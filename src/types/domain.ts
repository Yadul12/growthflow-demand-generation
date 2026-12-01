export type CampaignChannel =
  | 'LinkedIn'
  | 'Email'
  | 'Search'
  | 'SEO'
  | 'Webinars'
  | 'Events';

export type CrmStage =
  | 'New Lead'
  | 'Enriched'
  | 'Marketing Qualified'
  | 'Sales Qualified'
  | 'Discovery Scheduled'
  | 'Demo Scheduled'
  | 'Opportunity'
  | 'Won'
  | 'Lost';

export const CRM_STAGES: CrmStage[] = [
  'New Lead',
  'Enriched',
  'Marketing Qualified',
  'Sales Qualified',
  'Discovery Scheduled',
  'Demo Scheduled',
  'Opportunity',
  'Won',
  'Lost',
];

export const CAMPAIGN_CHANNELS: CampaignChannel[] = [
  'LinkedIn',
  'Email',
  'Search',
  'SEO',
  'Webinars',
  'Events',
];

export type CaptureSource =
  | 'landing_page'
  | 'demo_form'
  | 'webinar'
  | 'csv_import'
  | 'campaign_link'
  | 'webhook';

export type ConsentStatus = 'opted_in' | 'pending' | 'opted_out';

export type BuyerPersona =
  | 'Chief Sales Officer'
  | 'VP Sales'
  | 'Head of Distribution'
  | 'Commercial Director'
  | 'CIO / CTO';

export const BUYER_PERSONAS: BuyerPersona[] = [
  'Chief Sales Officer',
  'VP Sales',
  'Head of Distribution',
  'Commercial Director',
  'CIO / CTO',
];

export interface QualificationWeights {
  industryFit: number;
  enterpriseSuitability: number;
  personaRelevance: number;
  businessNeed: number;
  engagementLevel: number;
  buyingIntent: number;
  dataCompleteness: number;
}

export interface QualificationBreakdown {
  industryFit: number;
  enterpriseSuitability: number;
  personaRelevance: number;
  businessNeed: number;
  engagementLevel: number;
  buyingIntent: number;
  dataCompleteness: number;
}

export interface QualificationModel {
  id: string;
  name: string;
  mqlThreshold: number;
  sqlThreshold: number;
  weights: QualificationWeights;
  targetIndustries: string[];
  targetPersonas: string[];
  updatedAt: string;
}

export interface QualificationResult {
  fitScore: number;
  isMql: boolean;
  eligibility: 'MQL Eligible' | 'Nurture Recommended' | 'Low Fit';
  reasoning: string;
  recommendedNextAction: string;
  suggestedSalesApproach: string;
  breakdown: QualificationBreakdown;
  mode: 'llm' | 'deterministic';
  evaluatedAt: string;
}

export interface LeadActivity {
  id: string;
  leadId: string;
  activityType:
    | 'captured'
    | 'qualified'
    | 'stage_changed'
    | 'note_added'
    | 'email_logged'
    | 'workflow_triggered'
    | 'handoff_completed';
  title: string;
  details: string;
  actor: string;
  createdAt: string;
}

export interface Lead {
  id: string;
  company: string;
  workEmail: string;
  name: string;
  designation: string;
  country: string;
  industry: string;
  companySize?: string;
  acquisitionChannel: CampaignChannel;
  captureSource: CaptureSource;
  campaignId: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  consentStatus: ConsentStatus;
  crmStage: CrmStage;
  owner: string;
  dealValue: number;
  followUpDate: string;
  notes: string;
  statedPainPoint?: string;
  engagementActions: number;
  buyingIntentSignal: 'High' | 'Medium' | 'Low';
  fitScore: number;
  isMql: boolean;
  qualificationReasoning: string;
  recommendedNextAction: string;
  suggestedSalesApproach: string;
  qualificationBreakdown: QualificationBreakdown;
  qualificationMode: 'llm' | 'deterministic';
  activities: LeadActivity[];
  isSimulated: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ContentScheduleItem {
  id: string;
  title: string;
  channel: CampaignChannel;
  scheduledDate: string;
  owner: string;
  status: 'Planned' | 'Ready' | 'Published (Demo)';
}

export interface Campaign {
  id: string;
  name: string;
  channel: CampaignChannel;
  status: 'Draft' | 'Active' | 'Paused' | 'Completed';
  budget: number;
  spent: number;
  visitors: number;
  targetAudience: string;
  owner: string;
  startDate: string;
  endDate: string;
  objective: string;
  contentSchedule: ContentScheduleItem[];
  isSimulated: boolean;
  createdAt: string;
}

export type WorkflowKey = 'workflow_a' | 'workflow_b' | 'workflow_c' | 'workflow_d';

export interface WorkflowExecution {
  id: string;
  workflowKey: WorkflowKey;
  workflowName: string;
  leadId?: string;
  leadEmail?: string;
  executionMode: 'live_n8n' | 'simulated';
  status: 'confirmed' | 'failed' | 'simulated_success';
  durationMs: number;
  payload: Record<string, unknown>;
  response: Record<string, unknown>;
  createdAt: string;
}

export interface EmailTemplate {
  id: string;
  name: string;
  category: 'Welcome' | 'Nurture' | 'Webinar' | 'Follow-Up' | 'Sales Handoff';
  persona: BuyerPersona | 'All Personas';
  subject: string;
  body: string;
  approved: boolean;
  updatedAt: string;
}

export interface EmailLog {
  id: string;
  templateId: string;
  leadId?: string;
  recipientEmail: string;
  subject: string;
  deliveryMode: 'preview' | 'test' | 'live_resend';
  status:
    | 'previewed'
    | 'test_logged'
    | 'sent_confirmed'
    | 'blocked_no_consent'
    | 'failed';
  providerMessageId?: string;
  errorMessage?: string;
  createdAt: string;
}

export interface LandingVariant {
  id: 'variant_a' | 'variant_b';
  name: string;
  headline: string;
  subheadline: string;
  primaryCta: string;
  secondaryCta: string;
  seoTitle: string;
  seoDescription: string;
  heroBadge: string;
  updatedAt: string;
}

export type ContentFormat =
  | 'linkedin_post'
  | 'product_announcement'
  | 'cold_email'
  | 'nurture_sequence'
  | 'webinar_invite'
  | 'ad_copy'
  | 'landing_copy'
  | 'case_study_outline'
  | 'sales_collateral';

export type ContentTone =
  | 'Executive & Strategic'
  | 'Consultative & Data-Backed'
  | 'Technical & Architectural'
  | 'Direct & Action-Oriented';

export type CampaignObjective =
  | 'Book Enterprise Demos'
  | 'Drive Webinar Registrations'
  | 'Generate Technical Evaluation'
  | 'Accelerate Pipeline Conversion'
  | 'Build Category Awareness';

export interface ContentAsset {
  id: string;
  format: ContentFormat;
  persona: BuyerPersona;
  tone: ContentTone;
  objective: CampaignObjective;
  title: string;
  content: string;
  generationMode: 'llm' | 'template_fallback';
  createdAt: string;
}

export interface SystemStatus {
  supabaseConfigured: boolean;
  llmConfigured: boolean;
  llmProvider: 'openai' | 'gemini' | 'none';
  n8nConfigured: boolean;
  resendConfigured: boolean;
  adPlatformsConnected: boolean;
}

export interface WorkspaceSnapshot {
  leads: Lead[];
  campaigns: Campaign[];
  qualificationModel: QualificationModel;
  workflowExecutions: WorkflowExecution[];
  emailTemplates: EmailTemplate[];
  emailLogs: EmailLog[];
  landingVariants: LandingVariant[];
  contentAssets: ContentAsset[];
  systemStatus: SystemStatus;
}
