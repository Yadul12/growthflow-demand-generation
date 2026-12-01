-- ============================================================================
-- GrowthFlow AI - Supabase PostgreSQL Initial Schema
-- Independent Portfolio Project inspired by Salescode.ai
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Campaigns
CREATE TABLE IF NOT EXISTS public.campaigns (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  channel TEXT NOT NULL CHECK (channel IN ('LinkedIn', 'Email', 'Search', 'SEO', 'Webinars', 'Events')),
  status TEXT NOT NULL CHECK (status IN ('Draft', 'Active', 'Paused', 'Completed')),
  budget NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (budget >= 0),
  spent NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (spent >= 0),
  visitors INTEGER NOT NULL DEFAULT 0 CHECK (visitors >= 0),
  target_audience TEXT NOT NULL,
  owner TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  objective TEXT NOT NULL,
  content_schedule JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_simulated BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Leads
CREATE TABLE IF NOT EXISTS public.leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company TEXT NOT NULL,
  work_email TEXT NOT NULL,
  name TEXT NOT NULL,
  designation TEXT NOT NULL,
  country TEXT NOT NULL,
  industry TEXT NOT NULL,
  company_size TEXT,
  acquisition_channel TEXT NOT NULL CHECK (acquisition_channel IN ('LinkedIn', 'Email', 'Search', 'SEO', 'Webinars', 'Events')),
  capture_source TEXT NOT NULL CHECK (capture_source IN ('landing_page', 'demo_form', 'webinar', 'csv_import', 'campaign_link', 'webhook')),
  campaign_id TEXT REFERENCES public.campaigns(id) ON DELETE SET NULL,
  utm_source TEXT DEFAULT '',
  utm_medium TEXT DEFAULT '',
  utm_campaign TEXT DEFAULT '',
  consent_status TEXT NOT NULL DEFAULT 'pending' CHECK (consent_status IN ('opted_in', 'pending', 'opted_out')),
  crm_stage TEXT NOT NULL DEFAULT 'New Lead' CHECK (crm_stage IN (
    'New Lead',
    'Enriched',
    'Marketing Qualified',
    'Sales Qualified',
    'Discovery Scheduled',
    'Demo Scheduled',
    'Opportunity',
    'Won',
    'Lost'
  )),
  owner TEXT NOT NULL DEFAULT 'Unassigned',
  deal_value NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (deal_value >= 0),
  follow_up_date DATE,
  notes TEXT NOT NULL DEFAULT '',
  stated_pain_point TEXT DEFAULT '',
  engagement_actions INTEGER NOT NULL DEFAULT 1,
  buying_intent_signal TEXT DEFAULT 'Medium',
  fit_score INTEGER NOT NULL DEFAULT 0 CHECK (fit_score >= 0 AND fit_score <= 100),
  is_mql BOOLEAN NOT NULL DEFAULT FALSE,
  qualification_reasoning TEXT NOT NULL DEFAULT '',
  recommended_next_action TEXT NOT NULL DEFAULT '',
  suggested_sales_approach TEXT NOT NULL DEFAULT '',
  qualification_breakdown JSONB NOT NULL DEFAULT '{}'::jsonb,
  qualification_mode TEXT NOT NULL DEFAULT 'deterministic' CHECK (qualification_mode IN ('llm', 'deterministic')),
  is_simulated BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS leads_work_email_lower_idx ON public.leads (LOWER(work_email));
CREATE INDEX IF NOT EXISTS leads_campaign_id_idx ON public.leads (campaign_id);
CREATE INDEX IF NOT EXISTS leads_crm_stage_idx ON public.leads (crm_stage);
CREATE INDEX IF NOT EXISTS leads_channel_idx ON public.leads (acquisition_channel);

-- 3. Lead Activities & Qualification History
CREATE TABLE IF NOT EXISTS public.lead_activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID NOT NULL REFERENCES public.leads(id) ON DELETE CASCADE,
  activity_type TEXT NOT NULL,
  title TEXT NOT NULL,
  details TEXT NOT NULL DEFAULT '',
  actor TEXT NOT NULL DEFAULT 'System',
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS lead_activities_lead_id_idx ON public.lead_activities (lead_id);

-- 4. Qualification Scoring Model
CREATE TABLE IF NOT EXISTS public.qualification_models (
  id TEXT PRIMARY KEY DEFAULT 'default',
  name TEXT NOT NULL,
  mql_threshold INTEGER NOT NULL DEFAULT 68 CHECK (mql_threshold >= 0 AND mql_threshold <= 100),
  sql_threshold INTEGER NOT NULL DEFAULT 80 CHECK (sql_threshold >= 0 AND sql_threshold <= 100),
  weights JSONB NOT NULL,
  target_industries JSONB NOT NULL DEFAULT '[]'::jsonb,
  target_personas JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. n8n Workflow Executions
CREATE TABLE IF NOT EXISTS public.workflow_executions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workflow_key TEXT NOT NULL CHECK (workflow_key IN ('workflow_a', 'workflow_b', 'workflow_c', 'workflow_d')),
  workflow_name TEXT NOT NULL,
  lead_id UUID REFERENCES public.leads(id) ON DELETE SET NULL,
  lead_email TEXT,
  execution_mode TEXT NOT NULL CHECK (execution_mode IN ('live_n8n', 'simulated')),
  status TEXT NOT NULL CHECK (status IN ('confirmed', 'failed', 'simulated_success')),
  duration_ms INTEGER NOT NULL DEFAULT 0,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  response JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Email Templates
CREATE TABLE IF NOT EXISTS public.email_templates (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  persona TEXT NOT NULL,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  approved BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Email Delivery Logs
CREATE TABLE IF NOT EXISTS public.email_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  template_id TEXT REFERENCES public.email_templates(id) ON DELETE SET NULL,
  lead_id UUID REFERENCES public.leads(id) ON DELETE SET NULL,
  recipient_email TEXT NOT NULL,
  subject TEXT NOT NULL,
  delivery_mode TEXT NOT NULL CHECK (delivery_mode IN ('preview', 'test', 'live_resend')),
  status TEXT NOT NULL CHECK (status IN ('previewed', 'test_logged', 'sent_confirmed', 'blocked_no_consent', 'failed')),
  provider_message_id TEXT,
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Landing Page Variants
CREATE TABLE IF NOT EXISTS public.landing_variants (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  headline TEXT NOT NULL,
  subheadline TEXT NOT NULL,
  primary_cta TEXT NOT NULL,
  secondary_cta TEXT NOT NULL,
  seo_title TEXT NOT NULL,
  seo_description TEXT NOT NULL,
  hero_badge TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. AI Content Studio Assets
CREATE TABLE IF NOT EXISTS public.content_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  format TEXT NOT NULL,
  persona TEXT NOT NULL,
  tone TEXT NOT NULL,
  objective TEXT NOT NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  generation_mode TEXT NOT NULL CHECK (generation_mode IN ('llm', 'template_fallback')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Row Level Security (enable RLS and allow authenticated workspace access)
ALTER TABLE public.campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lead_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.qualification_models ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workflow_executions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.landing_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_assets ENABLE ROW LEVEL SECURITY;

-- Policies for authenticated users (and public insert on leads/read on landing_variants for demo landing page)
CREATE POLICY "Authenticated full access campaigns" ON public.campaigns FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated full access leads" ON public.leads FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Public insert leads from landing" ON public.leads FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Authenticated full access activities" ON public.lead_activities FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated full access qual_models" ON public.qualification_models FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated full access workflows" ON public.workflow_executions FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated full access email_templates" ON public.email_templates FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated full access email_logs" ON public.email_logs FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Public read landing_variants" ON public.landing_variants FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Authenticated write landing_variants" ON public.landing_variants FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated full access content_assets" ON public.content_assets FOR ALL TO authenticated USING (true) WITH CHECK (true);
