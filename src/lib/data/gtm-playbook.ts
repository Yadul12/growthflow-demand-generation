import { BuyerPersona } from '@/types/domain';

export interface ClaimBadge {
  type: 'Public Basis' | 'Hypothesis' | 'Illustrative';
  note: string;
}

export interface PersonaPlaybook {
  persona: BuyerPersona;
  roleFocus: string;
  keyKPIs: string[];
  corePainPoints: string[];
  valueProposition: string;
  primaryMessage: string;
  proofAngle: string;
  objectionHandler: string;
  recommendedChannel: string;
}

export interface GtmPlaybook {
  productName: string;
  category: string;
  positioningStatement: string;
  icp: {
    industries: string[];
    companyScale: string;
    geographies: string[];
    techEnvironment: string[];
    disqualifiers: string[];
  };
  valuePropositionPillars: {
    title: string;
    description: string;
    claimType: ClaimBadge;
  }[];
  painPoints: {
    challenge: string;
    impact: string;
    howAgentHelps: string;
  }[];
  personas: PersonaPlaybook[];
  campaignObjectives: {
    objective: string;
    targetMetric: string;
    horizon: string;
    isHypothesis: boolean;
  }[];
  channelStrategy: {
    channel: string;
    roleInFunnel: string;
    budgetSharePct: number;
    tactics: string;
  }[];
  launchTimeline: {
    phase: string;
    weeks: string;
    focus: string;
    deliverables: string[];
  }[];
}

export const GTM_PLAYBOOK: GtmPlaybook = {
  productName: 'AI Sales Agent for FMCG/CPG Businesses',
  category: 'Enterprise Field Sales & Distribution Intelligence',
  positioningStatement:
    'For mid-to-large FMCG/CPG commercial organizations managing high-frequency retail beats and distributor networks, this AI Sales Agent acts as an always-on commercial copilot across field reps, supervisors, and retailers—grounded in public FMCG AI capabilities such as guided selling, automated order capture, and route execution intelligence, without replacing core ERP/DMS systems.',
  icp: {
    industries: [
      'Packaged Food & Snacks',
      'Beverages & Bottling',
      'Personal Care & Cosmetics',
      'Home Care & Hygiene',
      'Dairy & Cold Chain FMCG',
      'Consumer Health & OTC',
    ],
    companyScale:
      'Enterprises with 150+ field sales reps or 15,000+ active general trade / modern trade retail outlets',
    geographies: [
      'India & South Asia',
      'Southeast Asia',
      'Middle East & Africa',
      'LATAM & Emerging GT Markets',
    ],
    techEnvironment: [
      'SAP ECC / S4HANA, Oracle NetSuite, Microsoft Dynamics',
      'Existing Distributor Management Systems (DMS) or SFA tools',
      'WhatsApp / Mobile-first field workflows',
    ],
    disqualifiers: [
      'Single-store retail or direct-to-consumer only with zero field distribution',
      'Non-CPG B2C software or consumer agencies without SKU distribution',
    ],
  },
  valuePropositionPillars: [
    {
      title: 'Guided Beat & Order Execution',
      description:
        'Surfaces outlet-specific SKU recommendations, must-sell priorities, and scheme prompts before every store visit.',
      claimType: {
        type: 'Public Basis',
        note: 'Aligned with publicly described FMCG AI Sales Agent workflows (guided selling & conversational order capture).',
      },
    },
    {
      title: 'Always-On Retailer Self-Ordering Assistance',
      description:
        'Enables retailers and sub-distributors to place replenishment orders conversationally between rep visits.',
      claimType: {
        type: 'Public Basis',
        note: 'Based on publicly discussed conversational AI ordering for general trade retail.',
      },
    },
    {
      title: 'Faster Ramp & Higher Assortment Depth',
      description:
        'Hypothesis: AI-guided SKU prompts at the point of order can increase lines per bill and reduce zero-billing outlets during product launches.',
      claimType: {
        type: 'Hypothesis',
        note: 'Commercial outcome hypothesis to be validated during a scoped 6–8 week pilot; not a guaranteed benchmark.',
      },
    },
    {
      title: 'Non-Disruptive ERP & DMS Overlay',
      description:
        'Connects via APIs/webhooks to existing billing and inventory layers so IT teams avoid multi-year rip-and-replace projects.',
      claimType: {
        type: 'Illustrative',
        note: 'Architectural pattern illustrated in this prototype via webhook & CRM sync workflows.',
      },
    },
  ],
  painPoints: [
    {
      challenge: 'Inconsistent execution across thousands of general trade outlets',
      impact: 'Reps default to taking only top-5 fast-moving SKUs, missing high-margin new launches.',
      howAgentHelps: 'Delivers a concise, outlet-level recommended order basket and active trade scheme alert before check-in.',
    },
    {
      challenge: 'Manual, error-prone order capture via calls and chat',
      impact: 'Distributors spend hours reconciling SKU codes, pack sizes, and scheme eligibility.',
      howAgentHelps: 'Normalizes natural-language order requests into structured SKU quantities ready for DMS ingestion.',
    },
    {
      challenge: 'Delayed visibility for regional managers and commercial directors',
      impact: 'Underperforming beats and stockout risks are discovered only at month-end close.',
      howAgentHelps: 'Flags daily coverage gaps, stalled outlets, and promo compliance exceptions automatically.',
    },
    {
      challenge: 'High field rep attrition and slow onboarding',
      impact: 'New territory reps take months to learn outlet buying patterns and scheme rules.',
      howAgentHelps: 'Acts as an embedded digital coach summarizing each outlet history and next best action.',
    },
  ],
  personas: [
    {
      persona: 'Chief Sales Officer',
      roleFocus: 'Revenue growth, distribution expansion, new product launch velocity, margin mix',
      keyKPIs: ['Net Revenue Growth', 'Effective Outlet Coverage', 'New SKU Numeric Distribution', 'Gross Margin Mix'],
      corePainPoints: [
        'New launches stall after initial distributor push because frontline reps stick to familiar SKUs.',
        'Trade spend leakage when promotions are poorly communicated at the store level.',
      ],
      valueProposition:
        'Turns commercial strategy into consistent daily store-level execution across every territory without adding headcount.',
      primaryMessage:
        'Bridge the gap between boardroom growth targets and kirana-level execution with an AI Sales Agent guiding every rep and retailer interaction.',
      proofAngle: 'Illustrative 6-week pilot framework measuring lines per bill and launch SKU adoption.',
      objectionHandler: 'Starts in one region alongside existing SFA tools—zero disruption to national sales operations.',
      recommendedChannel: 'LinkedIn Executive ABM & CPG Leadership Roundtables',
    },
    {
      persona: 'VP Sales',
      roleFocus: 'Territory quota attainment, rep productivity, beat discipline, forecast reliability',
      keyKPIs: ['Calls per Day', 'Productive Call Rate', 'Lines per Order', 'Rep Ramp Time'],
      corePainPoints: [
        'Managers spend hours chasing spreadsheets instead of coaching underperforming territories.',
        'New reps struggle to recall complex slab discounts and outlet history.',
      ],
      valueProposition:
        'Gives every territory rep a real-time pre-call brief and automated post-call order summary.',
      primaryMessage:
        'Help every rep perform like your top 20% performers—automate routine order capture and surface the highest-yield SKUs at every stop.',
      proofAngle: 'Interactive AI Agent dialogue demo + supervisor exception dashboard.',
      objectionHandler: 'Designed for sub-30-second interactions on mobile/messaging so reps adopt it immediately.',
      recommendedChannel: 'LinkedIn & Search High-Intent Evaluation',
    },
    {
      persona: 'Head of Distribution',
      roleFocus: 'Distributor fill rates, stock replenishment, rural/urban beat coverage, claim hygiene',
      keyKPIs: ['Order Fill Rate', 'Zero-Billing Outlets %', 'Distributor Turnaround Time', 'Beat Coverage'],
      corePainPoints: [
        'Stockouts at sub-distributors and missed between-visit replenishment orders.',
        'Manual WhatsApp/phone orders creating SKU mismatches and invoice disputes.',
      ],
      valueProposition:
        'Captures clean, structured retailer orders 24/7 and aligns distributor replenishment with actual outlet pull.',
      primaryMessage:
        'Eliminate missed orders between field visits—let retailers reorder effortlessly while your distributors receive clean, scheme-validated orders.',
      proofAngle: 'Live webinar breakdown on general trade ordering & distributor sync.',
      objectionHandler: 'Works over familiar messaging workflows while syncing clean JSON payloads into your DMS.',
      recommendedChannel: 'Industry Webinars & Outbound Nurture',
    },
    {
      persona: 'Commercial Director',
      roleFocus: 'Trade promotion ROI, pricing/pack architecture, channel profitability',
      keyKPIs: ['Trade Spend ROI', 'Promo Compliance %', 'Assortment Mix', 'Revenue per Outlet'],
      corePainPoints: [
        'Heavy trade discounts fail to lift priority SKUs because reps forget or misexplain slab terms.',
        'Limited feedback loop on which outlet segments respond to specific promos.',
      ],
      valueProposition:
        'Puts the right trade scheme in front of the right outlet segment at the exact moment of ordering.',
      primaryMessage:
        'Stop leaving trade margin on the table—deliver contextual scheme nudges and pack-mix recommendations directly inside the order flow.',
      proofAngle: 'Illustrative trade-promo nudge scenarios & funnel ROI model.',
      objectionHandler: 'Configurable business rules ensure discount guardrails are never violated.',
      recommendedChannel: 'SEO Playbooks & Targeted Email Nurture',
    },
    {
      persona: 'CIO / CTO',
      roleFocus: 'ERP/DMS integration, data security, LLM governance, low TCO, uptime',
      keyKPIs: ['Integration Time-to-Value', 'API Reliability', 'Data Governance & PII Controls', 'Total Cost of Ownership'],
      corePainPoints: [
        'Resistance to adding another disconnected point tool on top of SAP/Oracle and legacy DMS.',
        'Concerns around AI hallucinations on pricing, credit limits, or inventory.',
      ],
      valueProposition:
        'API-first orchestration layer with deterministic pricing/credit guardrails and zero core ERP replacement.',
      primaryMessage:
        'Deploy deterministic-guarded AI sales workflows that read from your ERP/DMS via standard APIs and never invent pricing or stock figures.',
      proofAngle: 'Architecture blueprint + webhook schema + deterministic fallback design.',
      objectionHandler: 'All pricing, schemes, and credit limits remain strictly source-of-truth from your ERP.',
      recommendedChannel: 'Email Technical Briefs & Search',
    },
  ],
  campaignObjectives: [
    {
      objective: 'Acquire qualified enterprise FMCG/CPG leads across target territories',
      targetMetric: '60+ qualified demo/webinar leads in Q4 demo window (Illustrative Target)',
      horizon: '12 Weeks',
      isHypothesis: true,
    },
    {
      objective: 'Achieve >= 45% Lead-to-MQL rate via ICP-focused LinkedIn & Search targeting',
      targetMetric: 'MQL threshold >= 68/100 on 7-factor qualification model',
      horizon: 'Ongoing',
      isHypothesis: true,
    },
    {
      objective: 'Convert MQLs to Sales Qualified Leads through persona-matched nurture',
      targetMetric: 'Target 50%+ MQL-to-SQL progression (Hypothesis)',
      horizon: '12 Weeks',
      isHypothesis: true,
    },
    {
      objective: 'Maintain automated sub-5-minute sales handoff & owner assignment for high-intent leads',
      targetMetric: '100% SQLs assigned with full qualification reasoning & follow-up task',
      horizon: 'Immediate',
      isHypothesis: false,
    },
  ],
  channelStrategy: [
    {
      channel: 'LinkedIn',
      roleInFunnel: 'Top & Mid Funnel — Executive ABM for CSO, VP Sales & Commercial Directors',
      budgetSharePct: 27,
      tactics: 'Persona-specific thought leadership, interactive walkthrough ads, lead-gen forms',
    },
    {
      channel: 'Search',
      roleInFunnel: 'High-Intent Capture — Active buyers evaluating FMCG SFA & AI sales tools',
      budgetSharePct: 21,
      tactics: 'Comparison landing pages (Variant A vs B), demo request conversion optimization',
    },
    {
      channel: 'Events',
      roleInFunnel: 'Executive Relationship & Pipeline Acceleration',
      budgetSharePct: 18,
      tactics: 'Invite-only CPG commercial roundtables and regional distributor summits',
    },
    {
      channel: 'Webinars',
      roleInFunnel: 'Mid-Funnel Education — Distribution & Sales Operations deep dives',
      budgetSharePct: 14,
      tactics: 'Live AI agent workflow demos with Q&A and downloadable pilot checklists',
    },
    {
      channel: 'SEO',
      roleInFunnel: 'Compounding Organic Discovery',
      budgetSharePct: 11,
      tactics: 'FMCG AI playbooks, general trade execution guides, ROI calculator briefs',
    },
    {
      channel: 'Email',
      roleInFunnel: 'Opt-in Nurture & Technical Stakeholder Activation',
      budgetSharePct: 9,
      tactics: 'Persona-segmented 3-touch nurture sequences for CIOs and Heads of Distribution',
    },
  ],
  launchTimeline: [
    {
      phase: 'Phase 1: Foundation & Positioning',
      weeks: 'Weeks 1–2',
      focus: 'ICP alignment, landing variants, scoring model & n8n webhook pipelines',
      deliverables: [
        'Finalize 5-persona messaging matrix & claim governance',
        'Deploy Variant A & B landing pages with UTM tracking',
        'Import & validate n8n Workflows A–D',
      ],
    },
    {
      phase: 'Phase 2: Demand Ignition',
      weeks: 'Weeks 3–6',
      focus: 'Launch LinkedIn ABM, High-Intent Search & SEO Playbook Hub',
      deliverables: [
        'Launch CSO/VP Sales LinkedIn campaigns',
        'Publish FMCG AI Execution Playbook for organic capture',
        'Activate automated AI lead qualification & nurture routing',
      ],
    },
    {
      phase: 'Phase 3: Mid-Funnel Acceleration',
      weeks: 'Weeks 7–9',
      focus: 'General Trade Webinar & CIO Architecture Briefing',
      deliverables: [
        'Host live AI Sales Agent webinar for distribution leaders',
        'Run opt-in persona nurture sequences for non-SQL leads',
        'Execute A/B headline review on Landing Variants',
      ],
    },
    {
      phase: 'Phase 4: Pipeline Conversion & Attribution',
      weeks: 'Weeks 10–12',
      focus: 'Executive Roundtable, Sales Handoff SLA & Funnel ROI Review',
      deliverables: [
        'Host CPG Commercial Leaders Roundtable',
        'Audit MQL-to-SQL conversion, CPL, and CAC by channel',
        'Reallocate budget toward top-performing acquisition channels',
      ],
    },
  ],
};
