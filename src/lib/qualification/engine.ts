import {
  Lead,
  QualificationBreakdown,
  QualificationModel,
  QualificationResult,
} from '@/types/domain';
import { isFreeEmailDomain } from '@/lib/validation/lead';

type ScorableLead = Pick<
  Lead,
  | 'company'
  | 'workEmail'
  | 'name'
  | 'designation'
  | 'country'
  | 'industry'
  | 'companySize'
  | 'captureSource'
  | 'consentStatus'
  | 'statedPainPoint'
  | 'engagementActions'
  | 'buyingIntentSignal'
>;

function ratioToWeighted(ratio: number, weight: number): number {
  const clamped = Math.max(0, Math.min(1, ratio));
  return Math.round(clamped * weight * 10) / 10;
}

/**
 * Deterministic 7-factor qualification engine.
 * Evaluates strictly from supplied lead attributes — never fabricates external company facts.
 */
export function scoreLead(lead: ScorableLead, model: QualificationModel): QualificationResult {
  const { weights } = model;
  const totalWeight =
    weights.industryFit +
    weights.enterpriseSuitability +
    weights.personaRelevance +
    weights.businessNeed +
    weights.engagementLevel +
    weights.buyingIntent +
    weights.dataCompleteness;

  const scale = totalWeight > 0 ? 100 / totalWeight : 1;

  // 1. Company-Industry Fit (based on supplied industry string)
  const ind = lead.industry.toLowerCase();
  let indRatio = 0.25;
  if (
    ind.includes('fmcg') ||
    ind.includes('cpg') ||
    ind.includes('beverage') ||
    ind.includes('dairy') ||
    ind.includes('personal care') ||
    ind.includes('home care') ||
    ind.includes('consumer health') ||
    ind.includes('snack') ||
    ind.includes('food')
  ) {
    indRatio = 1.0;
  } else if (ind.includes('retail') || ind.includes('distribution') || ind.includes('pharma')) {
    indRatio = 0.65;
  } else if (ind.includes('consulting') || ind.includes('hospitality') || ind.includes('single-location')) {
    indRatio = 0.2;
  }

  // 2. Enterprise Suitability (strictly from supplied companySize & corporate email domain)
  let entRatio = isFreeEmailDomain(lead.workEmail) ? 0.3 : 0.7;
  const sizeText = (lead.companySize || '').toLowerCase();
  const numericMatch = sizeText.match(/(\d[\d,]*)/);
  const extractedCount = numericMatch ? Number(numericMatch[1].replace(/,/g, '')) : 0;
  if (sizeText.includes('reps') || sizeText.includes('outlets')) {
    if (extractedCount >= 300) entRatio = 1.0;
    else if (extractedCount >= 100) entRatio = 0.85;
    else if (extractedCount >= 20) entRatio = 0.6;
    else entRatio = 0.25;
  } else if (sizeText.includes('single') || (extractedCount > 0 && extractedCount < 50)) {
    entRatio = 0.2;
  }

  // 3. Buyer Persona Relevance
  const role = lead.designation.toLowerCase();
  let personaRatio = 0.35;
  if (
    role.includes('chief sales') ||
    role.includes('cso') ||
    role.includes('vp sales') ||
    role.includes('head of distribution') ||
    role.includes('commercial director') ||
    role.includes('cio') ||
    role.includes('cto')
  ) {
    personaRatio = 1.0;
  } else if (
    role.includes('sales') ||
    role.includes('distribution') ||
    role.includes('trade') ||
    role.includes('commercial') ||
    role.includes('it') ||
    role.includes('architecture')
  ) {
    personaRatio = 0.72;
  } else if (role.includes('consultant') || role.includes('owner')) {
    personaRatio = 0.3;
  }

  // 4. Potential Business Need (from supplied statedPainPoint)
  const pain = (lead.statedPainPoint || '').toLowerCase();
  let needRatio = 0.35;
  if (
    pain.includes('general trade') ||
    pain.includes('distributor') ||
    pain.includes('sku') ||
    pain.includes('outlet') ||
    pain.includes('route') ||
    pain.includes('order') ||
    pain.includes('scheme') ||
    pain.includes('dms') ||
    pain.includes('erp') ||
    pain.includes('sfa')
  ) {
    needRatio = 1.0;
  } else if (pain.trim().length > 12) {
    needRatio = 0.65;
  }

  // 5. Engagement Level (from supplied engagementActions & captureSource)
  const actions = Math.max(0, lead.engagementActions || 1);
  let engRatio = Math.min(1, actions / 5);
  if (lead.captureSource === 'demo_form' && engRatio < 0.7) {
    engRatio = 0.75;
  }

  // 6. Buying Intent
  let intentRatio = 0.6;
  if (lead.buyingIntentSignal === 'High') intentRatio = 1.0;
  else if (lead.buyingIntentSignal === 'Low') intentRatio = 0.25;
  if (lead.captureSource === 'demo_form' && lead.buyingIntentSignal !== 'Low') {
    intentRatio = Math.max(intentRatio, 0.9);
  }

  // 7. Data Completeness & Opt-in Consent
  const fieldsPresent = [
    lead.company,
    lead.workEmail,
    lead.name,
    lead.designation,
    lead.country,
    lead.industry,
    lead.statedPainPoint,
    lead.companySize,
  ].filter((v) => Boolean(v && String(v).trim().length > 0)).length;
  let compRatio = fieldsPresent / 8;
  if (lead.consentStatus === 'opted_out') compRatio *= 0.4;
  else if (lead.consentStatus === 'pending') compRatio *= 0.8;

  const breakdown: QualificationBreakdown = {
    industryFit: Math.round(ratioToWeighted(indRatio, weights.industryFit) * scale),
    enterpriseSuitability: Math.round(ratioToWeighted(entRatio, weights.enterpriseSuitability) * scale),
    personaRelevance: Math.round(ratioToWeighted(personaRatio, weights.personaRelevance) * scale),
    businessNeed: Math.round(ratioToWeighted(needRatio, weights.businessNeed) * scale),
    engagementLevel: Math.round(ratioToWeighted(engRatio, weights.engagementLevel) * scale),
    buyingIntent: Math.round(ratioToWeighted(intentRatio, weights.buyingIntent) * scale),
    dataCompleteness: Math.round(ratioToWeighted(compRatio, weights.dataCompleteness) * scale),
  };

  const rawSum =
    breakdown.industryFit +
    breakdown.enterpriseSuitability +
    breakdown.personaRelevance +
    breakdown.businessNeed +
    breakdown.engagementLevel +
    breakdown.buyingIntent +
    breakdown.dataCompleteness;

  const fitScore = Math.max(0, Math.min(100, rawSum));
  const isMql = fitScore >= model.mqlThreshold && lead.consentStatus !== 'opted_out';
  const eligibility: QualificationResult['eligibility'] = isMql
    ? 'MQL Eligible'
    : fitScore >= Math.max(45, model.mqlThreshold - 18) && lead.consentStatus !== 'opted_out'
      ? 'Nurture Recommended'
      : 'Low Fit';

  const reasoningParts = [
    `Industry fit (${breakdown.industryFit}/${Math.round(weights.industryFit * scale)}): ${lead.industry}`,
    `Persona match (${breakdown.personaRelevance}/${Math.round(weights.personaRelevance * scale)}): ${lead.designation}`,
    `Enterprise signals (${breakdown.enterpriseSuitability}/${Math.round(weights.enterpriseSuitability * scale)}): ${
      lead.companySize ? `supplied scale "${lead.companySize}"` : 'no scale supplied; evaluated via corporate domain check'
    }`,
    `Intent & engagement (${breakdown.buyingIntent + breakdown.engagementLevel}): ${lead.buyingIntentSignal} intent, ${actions} touchpoint(s)`,
  ];

  if (lead.consentStatus === 'opted_out') {
    reasoningParts.push('Contact has opted out; excluded from automated MQL outreach.');
  }

  let recommendedNextAction = 'Keep in low-touch monitoring; do not enroll in outbound sales cadence.';
  let suggestedSalesApproach =
    'Confirm ICP relevance before dedicating AE discovery time.';

  if (fitScore >= model.sqlThreshold && lead.consentStatus === 'opted_in') {
    recommendedNextAction =
      'Trigger Sales Handoff (Workflow D): Assign Enterprise AE and schedule 30-min FMCG AI Sales Agent discovery.';
    suggestedSalesApproach = `Lead with ${lead.designation}-focused value proposition addressing "${
      lead.statedPainPoint || 'general trade execution & order velocity'
    }". Use interactive AI Agent transcript and scope a non-disruptive 6-week pilot.`;
  } else if (isMql) {
    recommendedNextAction =
      'Promote to Marketing Qualified (MQL) and invite to live walkthrough or persona-matched executive briefing.';
    suggestedSalesApproach = `Share role-specific benchmark brief for ${lead.designation} in ${lead.industry} and confirm ERP/DMS stack during SDR qualification.`;
  } else if (eligibility === 'Nurture Recommended') {
    recommendedNextAction =
      'Enroll in Workflow C Nurture Automation using approved educational email template (opt-in permitting).';
    suggestedSalesApproach =
      'Educate on general trade AI order automation and gather missing enterprise scale/pain-point context.';
  }

  return {
    fitScore,
    isMql,
    eligibility,
    reasoning: reasoningParts.join(' • '),
    recommendedNextAction,
    suggestedSalesApproach,
    breakdown,
    mode: 'deterministic',
    evaluatedAt: new Date().toISOString(),
  };
}

/**
 * Qualifies a lead using OpenAI or Gemini API when configured, with strict instruction
 * not to fabricate company facts. Falls back cleanly to deterministic rule-based scoring.
 */
export async function qualifyLeadWithAI(
  lead: ScorableLead,
  model: QualificationModel
): Promise<QualificationResult> {
  const deterministic = scoreLead(lead, model);
  const openAiKey = process.env.OPENAI_API_KEY;
  const geminiKey = process.env.GEMINI_API_KEY;

  if (!openAiKey && !geminiKey) {
    return deterministic;
  }

  const prompt = `You are a B2B SaaS Growth Marketing Lead Qualification Architect for an AI Sales Agent targeting FMCG/CPG enterprises.
Evaluate ONLY the supplied lead fields below. CRITICAL RULE: Do NOT fabricate, guess, or invent external company facts (such as revenue, employee headcount, or tech stack) that are not present in the input.

Supplied Lead Data:
- Company: ${lead.company}
- Work Email: ${lead.workEmail}
- Name: ${lead.name}
- Designation: ${lead.designation}
- Country: ${lead.country}
- Industry: ${lead.industry}
- Supplied Scale: ${lead.companySize || 'Not supplied'}
- Capture Source: ${lead.captureSource}
- Consent: ${lead.consentStatus}
- Stated Pain Point: ${lead.statedPainPoint || 'Not supplied'}
- Engagement Actions: ${lead.engagementActions}
- Buying Intent Signal: ${lead.buyingIntentSignal}

Baseline Deterministic Score: ${deterministic.fitScore}/100 (MQL threshold: ${model.mqlThreshold}).

Return strict JSON with keys:
{
  "reasoning": "concise 2-sentence qualification reasoning referencing only supplied attributes",
  "recommendedNextAction": "specific operational next step",
  "suggestedSalesApproach": "tailored B2B sales approach for this persona and pain point"
}`;

  try {
    if (openAiKey) {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openAiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          temperature: 0.2,
          response_format: { type: 'json_object' },
          messages: [{ role: 'user', content: prompt }],
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          choices?: { message?: { content?: string } }[];
        };
        const raw = data.choices?.[0]?.message?.content;
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<QualificationResult>;
          return {
            ...deterministic,
            reasoning: parsed.reasoning || deterministic.reasoning,
            recommendedNextAction:
              parsed.recommendedNextAction || deterministic.recommendedNextAction,
            suggestedSalesApproach:
              parsed.suggestedSalesApproach || deterministic.suggestedSalesApproach,
            mode: 'llm',
          };
        }
      }
    } else if (geminiKey) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
          geminiKey
        )}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: 'application/json', temperature: 0.2 },
          }),
        }
      );
      if (res.ok) {
        const data = (await res.json()) as {
          candidates?: { content?: { parts?: { text?: string }[] } }[];
        };
        const raw = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<QualificationResult>;
          return {
            ...deterministic,
            reasoning: parsed.reasoning || deterministic.reasoning,
            recommendedNextAction:
              parsed.recommendedNextAction || deterministic.recommendedNextAction,
            suggestedSalesApproach:
              parsed.suggestedSalesApproach || deterministic.suggestedSalesApproach,
            mode: 'llm',
          };
        }
      }
    }
  } catch {
    // Fall back safely to deterministic scoring
  }

  return deterministic;
}
