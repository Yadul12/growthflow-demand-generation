import { describe, expect, it } from 'vitest';
import { INITIAL_LEADS } from '@/lib/data/seed';
import {
  findDuplicateLead,
  leadCreateSchema,
  mapCsvRowToLeadInput,
  parseLeadsCsv,
  toCsv,
} from '@/lib/validation/lead';

describe('Lead Validation, Duplicate Detection & CSV Engine', () => {
  it('detects duplicate email addresses case-insensitively', () => {
    const existing = INITIAL_LEADS[0];
    const match = findDuplicateLead(INITIAL_LEADS, existing.workEmail.toUpperCase());
    expect(match).toBeDefined();
    expect(match?.id).toBe(existing.id);
  });

  it('rejects invalid work emails via Zod schema', () => {
    const invalid = leadCreateSchema.safeParse({
      company: 'Test CPG',
      workEmail: 'not-an-email',
      name: 'Alex',
      designation: 'VP Sales',
      country: 'India',
      industry: 'FMCG',
    });
    expect(invalid.success).toBe(false);
  });

  it('parses quoted CSV rows and serializes round-trip safely', () => {
    const csv = toCsv(
      ['company', 'work_email', 'name', 'designation', 'country', 'industry'],
      [['Apex, Inc.', 'alex@apex.example', 'Alex Rivera', 'VP Sales', 'USA', 'CPG']]
    );
    const parsed = parseLeadsCsv(csv);
    expect(parsed.errors.length).toBe(0);
    expect(parsed.rows.length).toBe(1);

    const mapped = mapCsvRowToLeadInput(parsed.rows[0]);
    expect(mapped.valid).toBe(true);
    if (mapped.valid) {
      expect(mapped.data.company).toBe('Apex, Inc.');
      expect(mapped.data.workEmail).toBe('alex@apex.example');
    }
  });
});
