-- ============================================================================
-- GrowthFlow AI - Seed Data (Clearly marked simulated demo records)
-- All email addresses use RFC 2606 .example domains.
-- ============================================================================

INSERT INTO public.qualification_models (id, name, mql_threshold, sql_threshold, weights, target_industries, target_personas)
VALUES (
  'default',
  'FMCG / CPG Enterprise AI Sales Agent ICP Model v1',
  68,
  80,
  '{"industryFit": 22, "enterpriseSuitability": 15, "personaRelevance": 20, "businessNeed": 15, "engagementLevel": 10, "buyingIntent": 10, "dataCompleteness": 8}'::jsonb,
  '["FMCG", "CPG", "Food & Beverage", "Personal Care & Home Care", "Dairy & Cold Chain", "Consumer Health & OTC"]'::jsonb,
  '["Chief Sales Officer", "VP Sales", "Head of Distribution", "Commercial Director", "CIO / CTO"]'::jsonb
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.landing_variants (id, name, headline, subheadline, primary_cta, secondary_cta, seo_title, seo_description, hero_badge)
VALUES
(
  'variant_a',
  'Variant A — Field Sales Productivity & Revenue Lift',
  'Equip Every FMCG Rep and Retailer with an Autonomous AI Sales Agent',
  'Turn fragmented distributor calls, manual order-taking, and missed shelf replenishment into guided, AI-assisted route execution across general trade and modern trade.',
  'Request Enterprise Walkthrough',
  'Explore AI Agent Demo',
  'AI Sales Agent for FMCG & CPG Commercial Teams | GrowthFlow AI Prototype',
  'Independent portfolio campaign prototype showcasing an AI Sales Agent for FMCG/CPG field sales, distributor management, and trade promotion execution.',
  'Portfolio Campaign Prototype • FMCG/CPG AI Sales Agent'
),
(
  'variant_b',
  'Variant B — Distribution Intelligence & Retail Execution',
  'Zero Missed Orders Across 100,000+ Retail Outlets with AI Route Intelligence',
  'Automate retailer order capture, smart SKU recommendations, and distributor replenishment workflows without disrupting your existing ERP or DMS.',
  'Book Distribution Architecture Review',
  'See Live Agent Transcript',
  'FMCG Distribution Intelligence & AI Sales Agent | GrowthFlow AI Prototype',
  'Discover how CPG distribution leaders evaluate AI Sales Agents for outlet coverage, SKU assortment compliance, and order velocity.',
  'Variant B Experiment • Distribution & Route Execution'
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.campaigns (id, name, channel, status, budget, spent, visitors, target_audience, owner, start_date, end_date, objective, is_simulated)
VALUES
('cmp-linkedin-cso', 'Q4 FMCG Executive LinkedIn ABM', 'LinkedIn', 'Active', 28000, 19400, 8400, 'CSO, VP Sales, Commercial Directors at Tier-1 & Tier-2 FMCG/CPG brands', 'Maya Nair', '2026-10-01', '2026-12-20', 'Generate enterprise demo requests from commercial leadership', TRUE),
('cmp-webinar-gt', 'AI in General Trade Execution Webinar', 'Webinars', 'Active', 14000, 10200, 4950, 'Head of Distribution & National Sales Heads across APAC & EMEA', 'Rohan Kulkarni', '2026-10-10', '2026-12-15', 'Educate distribution leaders on AI-assisted order & beat planning', TRUE),
('cmp-search-sfa', 'High-Intent FMCG SFA & AI Search', 'Search', 'Active', 22000, 16800, 6200, 'Commercial Ops & IT Leaders searching for FMCG sales automation', 'Elena Vance', '2026-09-20', '2026-12-31', 'Capture active software evaluation traffic', TRUE),
('cmp-email-cio', 'ERP-Ready AI Integration Outbound', 'Email', 'Active', 9500, 6100, 2900, 'CIO / CTO & Enterprise Architects running SAP/Oracle DMS', 'Maya Nair', '2026-10-15', '2026-12-10', 'Convert technical evaluators via architecture brief downloads', TRUE),
('cmp-seo-playbook', 'FMCG AI Playbook Organic Hub', 'SEO', 'Active', 11000, 7400, 9100, 'Organic commercial & trade marketing researchers', 'Elena Vance', '2026-09-01', '2026-12-31', 'Build compounding organic pipeline for CPG AI topics', TRUE),
('cmp-events-cpg', 'CPG Commercial Leaders Roundtable', 'Events', 'Completed', 18500, 17900, 2150, 'Invited VP Sales & CSOs from beverage and personal care enterprises', 'Rohan Kulkarni', '2026-09-15', '2026-11-15', 'Executive peer networking and high-ACV discovery booking', TRUE)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.email_templates (id, name, category, persona, subject, body, approved)
VALUES
('tpl-welcome-demo', 'Demo Request Confirmation', 'Welcome', 'VP Sales', 'Confirming your AI Sales Agent walkthrough for {{company}}', 'Hi {{name}},\n\nThank you for requesting an enterprise walkthrough of our AI Sales Agent for FMCG/CPG teams.\n\nBecause your role as {{designation}} in {{industry}} focuses on commercial execution, we will tailor the session to route productivity, smart SKU prompts, and ERP/DMS compatibility.\n\nBest regards,\nGrowthFlow AI Demo Team (Portfolio Prototype)', TRUE),
('tpl-nurture-1', 'FMCG General Trade Playbook', 'Nurture', 'Head of Distribution', 'How CPG distribution teams evaluate AI order assistants — {{company}}', 'Hi {{name}},\n\nMany {{industry}} distribution leaders tell us that late-day order entry and inconsistent retailer assortment slow down beat coverage.\n\nIn this brief note, we share our evaluation checklist for piloting an AI Sales Agent alongside your existing DMS.\n\nWould you like the 2-page architecture overview?\n\nBest,\nGrowthFlow AI Team', TRUE),
('tpl-nurture-2', 'CIO Integration Brief', 'Nurture', 'CIO / CTO', 'ERP & DMS integration patterns for {{company}}', 'Hi {{name}},\n\nFor {{designation}} stakeholders, security, auditability, and clean API integration with SAP/Oracle/DMS systems matter most.\n\nWe documented how read/write order guardrails and webhook sync operate without disrupting legacy billing.\n\nBest,\nGrowthFlow AI Team', TRUE),
('tpl-webinar-invite', 'Executive Webinar Invitation', 'Webinar', 'Chief Sales Officer', 'Invitation: AI-Assisted Field Execution in FMCG ({{company}})', 'Hi {{name}},\n\nJoin commercial and distribution peers exploring how AI Sales Agents support frontline reps and retail ordering.\n\nReserve your seat for the live architecture & workflow breakdown.\n\nBest,\nGrowthFlow AI Team', TRUE),
('tpl-demo-followup', 'Post-Demo Value Summary', 'Follow-Up', 'Commercial Director', 'Next steps & illustrative rollout plan for {{company}}', 'Hi {{name}},\n\nThanks for walking through the {{industry}} commercial scenarios with us.\n\nAttached in your workspace summary are the illustrative KPI hypotheses and pilot milestones for {{company}}.\n\nBest,\nGrowthFlow AI Team', TRUE),
('tpl-sales-handoff', 'AE Sales Handoff Intro', 'Sales Handoff', 'VP Sales', 'Introducing your enterprise account lead for {{company}}', 'Hi {{name}},\n\nBased on your {{designation}} priorities at {{company}}, I am connecting you with our enterprise account lead to scope a focused pilot.\n\nBest,\nGrowthFlow AI Team', TRUE)
ON CONFLICT (id) DO NOTHING;
