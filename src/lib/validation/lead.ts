import { z } from 'zod';
import {
  CAMPAIGN_CHANNELS,
  CRM_STAGES,
  CaptureSource,
  ConsentStatus,
  Lead,
} from '@/types/domain';

const FREE_EMAIL_DOMAINS = new Set([
  'gmail.com',
  'yahoo.com',
  'hotmail.com',
  'outlook.com',
  'aol.com',
  'icloud.com',
  'proton.me',
  'protonmail.com',
]);

export function isFreeEmailDomain(email: string): boolean {
  const parts = email.trim().toLowerCase().split('@');
  if (parts.length !== 2) return false;
  return FREE_EMAIL_DOMAINS.has(parts[1]);
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function findDuplicateLead(leads: Lead[], email: string): Lead | undefined {
  const normalized = normalizeEmail(email);
  return leads.find((l) => normalizeEmail(l.workEmail) === normalized);
}

export const leadCreateSchema = z.object({
  company: z.string().trim().min(2, 'Company name is required'),
  workEmail: z.string().trim().email('Valid work email is required'),
  name: z.string().trim().min(2, 'Full name is required'),
  designation: z.string().trim().min(2, 'Designation / title is required'),
  country: z.string().trim().min(2, 'Country is required'),
  industry: z.string().trim().min(2, 'Industry is required'),
  companySize: z.string().trim().optional().default(''),
  acquisitionChannel: z.enum(CAMPAIGN_CHANNELS as [string, ...string[]]).default('LinkedIn'),
  captureSource: z
    .enum(['landing_page', 'demo_form', 'webinar', 'csv_import', 'campaign_link', 'webhook'])
    .default('demo_form'),
  campaignId: z.string().trim().optional().default('cmp-linkedin-cso'),
  utmSource: z.string().trim().optional().default(''),
  utmMedium: z.string().trim().optional().default(''),
  utmCampaign: z.string().trim().optional().default(''),
  consentStatus: z.enum(['opted_in', 'pending', 'opted_out']).default('opted_in'),
  owner: z.string().trim().optional().default('Unassigned'),
  dealValue: z.coerce.number().min(0).optional().default(0),
  statedPainPoint: z.string().trim().optional().default(''),
  buyingIntentSignal: z.enum(['High', 'Medium', 'Low']).optional().default('Medium'),
  engagementActions: z.coerce.number().int().min(1).max(50).optional().default(2),
  notes: z.string().trim().optional().default(''),
});

export const leadUpdateSchema = z.object({
  crmStage: z.enum(CRM_STAGES as [string, ...string[]]).optional(),
  owner: z.string().trim().min(1).optional(),
  dealValue: z.coerce.number().min(0).optional(),
  followUpDate: z.string().trim().optional(),
  notes: z.string().trim().optional(),
  appendNote: z.string().trim().optional(),
  consentStatus: z.enum(['opted_in', 'pending', 'opted_out']).optional(),
  triggerHandoff: z.boolean().optional(),
  actor: z.string().trim().optional(),
});

export type LeadCreateInput = z.infer<typeof leadCreateSchema>;
export type LeadUpdateInput = z.infer<typeof leadUpdateSchema>;

export function assignDefaultOwner(fitScore: number, designation: string, country: string): string {
  if (fitScore < 55) return 'Marketing Nurture';
  const lowerRole = designation.toLowerCase();
  if (lowerRole.includes('cio') || lowerRole.includes('cto') || lowerRole.includes('it')) {
    return 'Siddharth Bose (Solutions Architect)';
  }
  const apacCountries = ['india', 'singapore', 'indonesia', 'malaysia', 'japan', 'thailand', 'vietnam'];
  if (apacCountries.includes(country.trim().toLowerCase())) {
    return 'Vikram Rao (Enterprise AE)';
  }
  return 'Ananya Sen (Enterprise AE)';
}

export function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export interface ParsedCsvResult {
  rows: Record<string, string>[];
  errors: { rowNumber: number; message: string }[];
}

export function parseLeadsCsv(csvText: string): ParsedCsvResult {
  const lines = csvText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .filter((l) => l.trim().length > 0);

  if (lines.length < 2) {
    return {
      rows: [],
      errors: [{ rowNumber: 1, message: 'CSV must include a header row and at least one data row.' }],
    };
  }

  const headers = parseCsvLine(lines[0]).map((h) =>
    h
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '')
  );

  const rows: Record<string, string>[] = [];
  const errors: { rowNumber: number; message: string }[] = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i]);
    if (cols.length !== headers.length) {
      errors.push({
        rowNumber: i + 1,
        message: `Column count mismatch: expected ${headers.length}, got ${cols.length}.`,
      });
      continue;
    }
    const row: Record<string, string> = {};
    headers.forEach((h, idx) => {
      row[h] = cols[idx] ?? '';
    });
    rows.push(row);
  }

  return { rows, errors };
}

export function mapCsvRowToLeadInput(
  row: Record<string, string>
): { valid: true; data: LeadCreateInput } | { valid: false; error: string } {
  const candidate = {
    company: row.company || row.company_name || '',
    workEmail: row.work_email || row.email || '',
    name: row.name || row.full_name || '',
    designation: row.designation || row.title || row.role || '',
    country: row.country || 'India',
    industry: row.industry || 'FMCG',
    companySize: row.company_size || '',
    acquisitionChannel: CAMPAIGN_CHANNELS.includes(row.acquisition_channel as never)
      ? row.acquisition_channel
      : 'Email',
    captureSource: 'csv_import' as CaptureSource,
    campaignId: row.campaign_id || 'cmp-email-cio',
    utmSource: row.utm_source || 'csv',
    utmMedium: row.utm_medium || 'import',
    utmCampaign: row.utm_campaign || 'bulk_upload',
    consentStatus: (['opted_in', 'pending', 'opted_out'].includes(row.consent_status)
      ? row.consent_status
      : 'pending') as ConsentStatus,
    statedPainPoint: row.stated_pain_point || row.pain_point || '',
    buyingIntentSignal: (['High', 'Medium', 'Low'].includes(row.buying_intent)
      ? row.buying_intent
      : 'Medium') as 'High' | 'Medium' | 'Low',
    engagementActions: Number(row.engagement_actions || 2) || 2,
    dealValue: Number(row.deal_value || 45000) || 45000,
    notes: row.notes || 'Imported via CSV',
  };

  const parsed = leadCreateSchema.safeParse(candidate);
  if (!parsed.success) {
    return {
      valid: false,
      error: parsed.error.issues.map((iss) => `${iss.path.join('.')}: ${iss.message}`).join('; '),
    };
  }
  return { valid: true, data: parsed.data };
}

export function escapeCsvCell(value: unknown): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function toCsv(headers: string[], rows: unknown[][]): string {
  const headerLine = headers.map(escapeCsvCell).join(',');
  const dataLines = rows.map((row) => row.map(escapeCsvCell).join(','));
  return [headerLine, ...dataLines].join('\n');
}
