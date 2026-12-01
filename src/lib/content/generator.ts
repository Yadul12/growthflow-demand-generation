import crypto from 'crypto';
import {
  BuyerPersona,
  CampaignObjective,
  ContentAsset,
  ContentFormat,
  ContentTone,
} from '@/types/domain';
import { GTM_PLAYBOOK } from '@/lib/data/gtm-playbook';

export interface ContentGenerateRequest {
  format: ContentFormat;
  persona: BuyerPersona;
  tone: ContentTone;
  objective: CampaignObjective;
  variationCount?: number;
  customContext?: string;
}

export interface GeneratedContentBundle {
  promptUsed: string;
  generationMode: 'llm' | 'template_fallback';
  variations: ContentAsset[];
}

export const CONTENT_FORMAT_LABELS: Record<ContentFormat, string> = {
  linkedin_post: 'LinkedIn Post',
  product_announcement: 'Product Announcement',
  cold_email: 'Cold Email',
  nurture_sequence: 'Email Nurture Sequence (3-Touch)',
  webinar_invite: 'Webinar Invitation',
  ad_copy: 'Advertising Copy',
  landing_copy: 'Landing Page Copy',
  case_study_outline: 'Case-Study Outline (Illustrative)',
  sales_collateral: 'Sales Collateral One-Pager',
};

function buildStructuredPrompt(req: ContentGenerateRequest): string {
  const personaPlaybook = GTM_PLAYBOOK.personas.find((p) => p.persona === req.persona);
  return `Role: Senior B2B SaaS Product Marketer for an AI Sales Agent built for FMCG/CPG commercial enterprises.
Format: ${CONTENT_FORMAT_LABELS[req.format]}
Target Buyer Persona: ${req.persona}
Core Persona Pain Points: ${(personaPlaybook?.corePainPoints || []).join(' | ')}
Value Proposition: ${personaPlaybook?.valueProposition || GTM_PLAYBOOK.positioningStatement}
Tone: ${req.tone}
Campaign Objective: ${req.objective}
Additional Context: ${req.customContext || 'Focus on general trade execution, SKU assortment depth, and non-disruptive ERP/DMS integration.'}
Compliance Guardrail: Do NOT claim unverified customer logos or fabricated ROI percentages. Label any illustrative scenarios clearly.
Generate ${req.variationCount || 2} distinct, actionable variations in JSON: { "variations": [{ "title": "...", "content": "..." }] }`;
}

function buildFallbackVariations(req: ContentGenerateRequest): ContentAsset[] {
  const personaInfo =
    GTM_PLAYBOOK.personas.find((p) => p.persona === req.persona) || GTM_PLAYBOOK.personas[0];
  const count = Math.max(1, Math.min(3, req.variationCount || 2));
  const now = new Date().toISOString();
  const contextLine = req.customContext ? `\nContext focus: ${req.customContext}\n` : '';

  const templates: Record<ContentFormat, { title: string; content: string }[]> = {
    linkedin_post: [
      {
        title: `${req.persona} Insight — Closing the Field Execution Gap`,
        content: `In FMCG/CPG, strategy rarely fails in the boardroom—it stalls on store visit #40 of the day.\n\nFor a ${req.persona}, the real bottleneck is ${personaInfo.corePainPoints[0]}\n\nAn AI Sales Agent built for general trade changes the daily workflow:\n• 15-second pre-call store brief with priority SKUs\n• Contextual trade scheme prompts at order entry\n• Clean, structured sync into existing DMS/ERP\n${contextLine}\nObjective: ${req.objective}. Explore the interactive walkthrough in our GrowthFlow AI prototype.`,
      },
      {
        title: `${req.persona} Perspective — Faster Ramp & Consistent Assortment`,
        content: `What separates your top 20% territory reps from the rest?\n\nUsually, it's recall: knowing which retailer is ready for a new SKU, which slab scheme applies, and when stockout risk is building.\n\nOur AI Sales Agent prototype puts that commercial intelligence inside every rep and retailer conversation—${personaInfo.valueProposition}\n\nWant to review the pilot blueprint for your ${personaInfo.recommendedChannel} motion?`,
      },
      {
        title: `Hypothesis Check for ${req.persona}s in CPG`,
        content: `Hypothesis we are testing with commercial leaders: guiding reps with 3 outlet-specific SKU nudges per visit can outperform static PDF scheme circulars.\n\nNo ERP rip-and-replace. Just deterministic-guarded order intelligence.\n\nComment or request a walkthrough to test the conversation flow yourself.`,
      },
    ],
    product_announcement: [
      {
        title: `Introducing the AI Sales Agent Prototype for FMCG/CPG (${req.persona} Edition)`,
        content: `Today we are showcasing our end-to-end AI Sales Agent experience tailored for ${req.persona}s.\n\nBuilt for high-frequency general trade and modern trade networks, the agent combines guided beat intelligence, conversational order capture, and ERP/DMS webhook sync.\n\nKey highlights:\n1. Role-aware briefs for field reps and supervisors\n2. Automated between-visit retailer replenishment\n3. Deterministic pricing and credit guardrails\n${contextLine}\nNote: Independent portfolio prototype inspired by Salescode.ai's Growth Marketing business.`,
      },
      {
        title: `Launch Note: Non-Disruptive AI Order Intelligence for CPG Teams`,
        content: `Commercial leaders shouldn't have to replace SAP, Oracle, or their DMS to adopt AI.\n\nOur AI Sales Agent overlays existing distribution workflows so ${req.persona} teams can pilot guided selling in one region within weeks.\n\nCTA: ${req.objective}.`,
      },
    ],
    cold_email: [
      {
        title: `Subject: Reducing missed SKUs across general trade for {{company}}`,
        content: `Hi {{name}},\n\nSpeaking with ${req.persona} peers in FMCG, one challenge keeps coming up: ${personaInfo.corePainPoints[0]}\n\nWe built an AI Sales Agent workflow that surfaces outlet-specific SKU recommendations and active trade schemes before every rep check-in—and captures clean orders without replacing your DMS.\n\nWould you be open to a 15-minute walkthrough focused on ${req.objective.toLowerCase()}?\n\nBest,\nGrowthFlow AI Team`,
      },
      {
        title: `Subject: Quick question on ${personaInfo.keyKPIs[0]} at {{company}}`,
        content: `Hi {{name}},\n\nAs {{designation}}, you're likely balancing ${personaInfo.keyKPIs.slice(0, 2).join(' and ')} across thousands of outlets.\n\n${personaInfo.primaryMessage}\n\nHappy to share an interactive prototype link or 6-week pilot checklist if helpful.\n\nBest,\nGrowthFlow AI Team`,
      },
    ],
    nurture_sequence: [
      {
        title: `Touch 1–3 Opt-In Nurture Sequence for ${req.persona}`,
        content: `--- TOUCH 1 (Day 1: Problem Reframe) ---\nSubject: Why FMCG field execution breaks between distributor & shelf\nBody: Hi {{name}}, ${personaInfo.corePainPoints[0]} Here is a 2-minute breakdown of how AI pre-call briefs address it.\n\n--- TOUCH 2 (Day 4: Architecture & Guardrails) ---\nSubject: Working alongside your existing ERP/DMS\nBody: Hi {{name}}, ${personaInfo.objectionHandler} No rip-and-replace required.\n\n--- TOUCH 3 (Day 8: Pilot Invitation) ---\nSubject: Scoping a 6-week regional pilot for {{company}}\nBody: Hi {{name}}, ready to test an illustrative route scenario with your team?`,
      },
      {
        title: `Alternative Value-First Nurture Track (${req.tone})`,
        content: `--- TOUCH 1 (Day 1) ---\nSubject: Checklist: Evaluating AI Sales Agents for CPG\nBody: Focuses on ${personaInfo.keyKPIs.join(', ')}.\n\n--- TOUCH 2 (Day 5) ---\nSubject: Live dialogue example: Retailer order capture in 25 seconds\nBody: Walks through conversational SKU validation and scheme eligibility.\n\n--- TOUCH 3 (Day 10) ---\nSubject: Executive walkthrough slot for {{company}}\nBody: Direct invite aligned to "${req.objective}".`,
      },
    ],
    webinar_invite: [
      {
        title: `Live Session Invite: AI Sales Agents in FMCG General Trade`,
        content: `Join commercial and distribution leaders for a live technical & GTM walkthrough.\n\nDesigned for: ${req.persona}\nTone: ${req.tone}\n\nWhat we will cover:\n• Live AI Sales Agent dialogue handling SKU upsells & schemes\n• How ${personaInfo.keyKPIs[0]} and ${personaInfo.keyKPIs[1]} are instrumented\n• ERP/DMS integration guardrails without system overhaul\n\nReserve your seat to ${req.objective.toLowerCase()}.`,
      },
      {
        title: `Short LinkedIn Event Invite for ${req.persona}s`,
        content: `Are your field reps still relying on static PDFs to pitch new SKUs?\n\nJoin our 30-minute interactive session built specifically for ${req.persona} teams in FMCG/CPG.\n\nIncludes downloadable pilot readiness checklist.`,
      },
    ],
    ad_copy: [
      {
        title: `LinkedIn Sponsored Ad — ${req.persona}`,
        content: `Intro Text: ${personaInfo.primaryMessage}\nHeadline: AI Sales Agent for FMCG/CPG Commercial Teams\nDescription: ${personaInfo.valueProposition}\nCTA Button: ${req.objective}`,
      },
      {
        title: `High-Intent Search Ad — FMCG AI Execution`,
        content: `Headline 1: AI Sales Agent for FMCG | Guided Beat & Order Capture\nHeadline 2: Overlay Existing SAP / DMS | Book Enterprise Walkthrough\nDescription: Help reps boost assortment depth & capture clean retailer orders. Independent prototype demo.`,
      },
    ],
    landing_copy: [
      {
        title: `Hero & Value Section Copy — ${req.persona} Variant`,
        content: `Badge: Built for ${req.persona}s in FMCG & CPG\nHeadline: ${personaInfo.primaryMessage}\nSubheadline: ${personaInfo.valueProposition}\nPrimary CTA: ${req.objective}\nBullet Proofs:\n- Address ${personaInfo.corePainPoints[0]}\n- Track ${personaInfo.keyKPIs.slice(0, 3).join(', ')}\n- ${personaInfo.objectionHandler}`,
      },
      {
        title: `Conversion Section & FAQ Copy`,
        content: `Section Title: Designed for Real-World General & Modern Trade\nSummary: Give reps instant pre-call context and let retailers reorder between visits—while IT retains deterministic pricing and credit controls.\nMicro-disclosure: Independent portfolio campaign prototype.`,
      },
    ],
    case_study_outline: [
      {
        title: `Illustrative Pilot Blueprint Outline (Not a Historical Claim)`,
        content: `[CLEAR LABEL: ILLUSTRATIVE PILOT TEMPLATE — NOT AN ACHIEVED CASE STUDY]\n\n1. Target Profile: Mid-to-large Beverage/Snacks CPG (400+ reps, 30,000 GT outlets)\n2. Baseline Challenge: ${personaInfo.corePainPoints[0]}\n3. Pilot Scope (6 Weeks, 2 Regions): Deploy AI Sales Agent pre-call briefs & conversational ordering\n4. Metrics Tracked: ${personaInfo.keyKPIs.join(', ')}\n5. Validation Criteria: Measure control vs. AI-assisted territory lines-per-bill and order accuracy.`,
      },
      {
        title: `Architecture Proof-of-Value Outline (${req.persona})`,
        content: `[ILLUSTRATIVE EVALUATION FRAMEWORK]\n\n• Week 1–2: Connect read-only SKU & scheme catalog via webhook\n• Week 3–4: Shadow mode validation with 25 field reps\n• Week 5–6: Controlled rollout & commercial KPI review for ${req.persona}.`,
      },
    ],
    sales_collateral: [
      {
        title: `Executive One-Pager — ${req.persona}`,
        content: `PRODUCT: AI Sales Agent for FMCG/CPG\nAUDIENCE: ${req.persona}\n\nWHY NOW:\n${personaInfo.corePainPoints.map((p) => `• ${p}`).join('\n')}\n\nVALUE DELIVERED:\n${personaInfo.valueProposition}\n\nKEY KPIS SUPPORTED:\n${personaInfo.keyKPIs.join(' | ')}\n\nOBJECTION HANDLING:\n${personaInfo.objectionHandler}`,
      },
      {
        title: `Discovery Call Battlecard — ${req.persona}`,
        content: `OPENING HOOK: "${personaInfo.primaryMessage}"\nDISCOVERY QUESTIONS:\n1. How are reps currently guided on new SKU launches at the store door?\n2. What share of distributor orders still arrive via unstructured calls or chat?\n3. Which KPIs matter most this quarter: ${personaInfo.keyKPIs.slice(0, 2).join(' or ')}?`,
      },
    ],
  };

  const pool = templates[req.format] || templates.linkedin_post;
  return Array.from({ length: count }).map((_, idx) => {
    const item = pool[idx % pool.length];
    return {
      id: crypto.randomUUID(),
      format: req.format,
      persona: req.persona,
      tone: req.tone,
      objective: req.objective,
      title: item.title,
      content: item.content,
      generationMode: 'template_fallback',
      createdAt: now,
    };
  });
}

export async function generateMarketingContent(
  req: ContentGenerateRequest
): Promise<GeneratedContentBundle> {
  const promptUsed = buildStructuredPrompt(req);
  const openAiKey = process.env.OPENAI_API_KEY;
  const geminiKey = process.env.GEMINI_API_KEY;

  if (openAiKey) {
    try {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openAiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          temperature: 0.5,
          response_format: { type: 'json_object' },
          messages: [{ role: 'user', content: promptUsed }],
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          choices?: { message?: { content?: string } }[];
        };
        const raw = data.choices?.[0]?.message?.content;
        if (raw) {
          const parsed = JSON.parse(raw) as {
            variations?: { title: string; content: string }[];
          };
          if (Array.isArray(parsed.variations) && parsed.variations.length > 0) {
            return {
              promptUsed,
              generationMode: 'llm',
              variations: parsed.variations.map((v) => ({
                id: crypto.randomUUID(),
                format: req.format,
                persona: req.persona,
                tone: req.tone,
                objective: req.objective,
                title: v.title || `${CONTENT_FORMAT_LABELS[req.format]} Variation`,
                content: v.content || '',
                generationMode: 'llm',
                createdAt: new Date().toISOString(),
              })),
            };
          }
        }
      }
    } catch {
      // Fallback below
    }
  } else if (geminiKey) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
          geminiKey
        )}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: promptUsed }] }],
            generationConfig: { responseMimeType: 'application/json', temperature: 0.5 },
          }),
        }
      );
      if (res.ok) {
        const data = (await res.json()) as {
          candidates?: { content?: { parts?: { text?: string }[] } }[];
        };
        const raw = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (raw) {
          const parsed = JSON.parse(raw) as {
            variations?: { title: string; content: string }[];
          };
          if (Array.isArray(parsed.variations) && parsed.variations.length > 0) {
            return {
              promptUsed,
              generationMode: 'llm',
              variations: parsed.variations.map((v) => ({
                id: crypto.randomUUID(),
                format: req.format,
                persona: req.persona,
                tone: req.tone,
                objective: req.objective,
                title: v.title || `${CONTENT_FORMAT_LABELS[req.format]} Variation`,
                content: v.content || '',
                generationMode: 'llm',
                createdAt: new Date().toISOString(),
              })),
            };
          }
        }
      }
    } catch {
      // Fallback below
    }
  }

  return {
    promptUsed,
    generationMode: 'template_fallback',
    variations: buildFallbackVariations(req),
  };
}
