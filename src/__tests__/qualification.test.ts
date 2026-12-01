import { describe, expect, it } from 'vitest';
import { DEFAULT_QUALIFICATION_MODEL } from '@/lib/data/seed';
import { qualifyLeadWithAI, scoreLead } from '@/lib/qualification/engine';

describe('AI Lead Qualification Engine', () => {
  it('scores an ideal FMCG CSO lead as MQL eligible within 0-100 range', () => {
    const res = scoreLead(
      {
        company: 'Apex Beverages Ltd',
        workEmail: 'arjun.mehta@apexbeverages.example',
        name: 'Arjun Mehta',
        designation: 'Chief Sales Officer',
        country: 'India',
        industry: 'Food & Beverage',
        companySize: '900 reps / 60,000 outlets',
        captureSource: 'demo_form',
        consentStatus: 'opted_in',
        statedPainPoint: 'Improve general trade SKU distribution and distributor replenishment',
        engagementActions: 5,
        buyingIntentSignal: 'High',
      },
      DEFAULT_QUALIFICATION_MODEL
    );

    expect(res.fitScore).toBeGreaterThanOrEqual(85);
    expect(res.fitScore).toBeLessThanOrEqual(100);
    expect(res.isMql).toBe(true);
    expect(res.eligibility).toBe('MQL Eligible');
    expect(res.mode).toBe('deterministic');
    expect(res.reasoning).toContain('Food & Beverage');
  });

  it('scores a single-store non-ICP lead below MQL threshold and respects opted_out consent', () => {
    const res = scoreLead(
      {
        company: 'Metro Boutique Bakery',
        workEmail: 'owner@gmail.com',
        name: 'Samira Khan',
        designation: 'Store Owner',
        country: 'UAE',
        industry: 'Single-Location Hospitality',
        companySize: '1 store / 12 employees',
        captureSource: 'landing_page',
        consentStatus: 'opted_out',
        statedPainPoint: 'POS register',
        engagementActions: 1,
        buyingIntentSignal: 'Low',
      },
      DEFAULT_QUALIFICATION_MODEL
    );

    expect(res.fitScore).toBeLessThan(DEFAULT_QUALIFICATION_MODEL.mqlThreshold);
    expect(res.isMql).toBe(false);
    expect(res.reasoning).toContain('opted out');
  });

  it('falls back cleanly to deterministic scoring when LLM API keys are unset', async () => {
    const oldOpenAi = process.env.OPENAI_API_KEY;
    const oldGemini = process.env.GEMINI_API_KEY;
    delete process.env.OPENAI_API_KEY;
    delete process.env.GEMINI_API_KEY;

    const res = await qualifyLeadWithAI(
      {
        company: 'FreshRoute Dairy',
        workEmail: 'priya@freshroutedairy.example',
        name: 'Priya Sharma',
        designation: 'VP Sales',
        country: 'India',
        industry: 'Dairy & Cold Chain',
        companySize: '400 reps',
        captureSource: 'webinar',
        consentStatus: 'opted_in',
        statedPainPoint: 'Early morning distributor order cutoff',
        engagementActions: 4,
        buyingIntentSignal: 'High',
      },
      DEFAULT_QUALIFICATION_MODEL
    );

    expect(res.mode).toBe('deterministic');
    expect(res.isMql).toBe(true);

    if (oldOpenAi) process.env.OPENAI_API_KEY = oldOpenAi;
    if (oldGemini) process.env.GEMINI_API_KEY = oldGemini;
  });
});
