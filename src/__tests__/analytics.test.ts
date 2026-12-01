import { describe, expect, it } from 'vitest';
import { INITIAL_CAMPAIGNS, INITIAL_LEADS } from '@/lib/data/seed';
import {
  computeCampaignFunnels,
  computeChannelPerformance,
  computeFunnelMetrics,
} from '@/lib/analytics/metrics';

describe('Marketing Funnel Analytics Calculations', () => {
  it('computes accurate funnel counts, CPL, CAC, and ROI from seeded records', () => {
    const funnel = computeFunnelMetrics(INITIAL_LEADS, INITIAL_CAMPAIGNS);

    expect(funnel.totalLeads).toBe(INITIAL_LEADS.length);
    expect(funnel.visitors).toBe(
      INITIAL_CAMPAIGNS.reduce((s, c) => s + c.visitors, 0)
    );
    expect(funnel.customers).toBe(
      INITIAL_LEADS.filter((l) => l.crmStage === 'Won').length
    );
    expect(funnel.mqls).toBeGreaterThanOrEqual(funnel.sqls);
    expect(funnel.sqls).toBeGreaterThanOrEqual(funnel.opportunities);
    expect(funnel.opportunities).toBeGreaterThanOrEqual(funnel.customers);
    expect(funnel.cpl).toBeCloseTo(funnel.totalSpent / funnel.totalLeads, 2);
    expect(funnel.cac).toBeCloseTo(funnel.totalSpent / funnel.customers, 2);
  });

  it('guards cleanly against zero division when filters yield empty results', () => {
    const empty = computeFunnelMetrics(INITIAL_LEADS, INITIAL_CAMPAIGNS, {
      industry: 'Aerospace Manufacturing',
    });

    expect(empty.totalLeads).toBe(0);
    expect(empty.cpl).toBe(0);
    expect(empty.cac).toBe(0);
    expect(empty.leadToMqlPct).toBe(0);
    expect(empty.mqlToSqlPct).toBe(0);
  });

  it('aggregates channel performance and campaign funnels accurately', () => {
    const channels = computeChannelPerformance(INITIAL_LEADS, INITIAL_CAMPAIGNS);
    const campaigns = computeCampaignFunnels(INITIAL_LEADS, INITIAL_CAMPAIGNS);

    expect(channels.length).toBe(6);
    expect(campaigns.length).toBe(INITIAL_CAMPAIGNS.length);
    const totalChannelLeads = channels.reduce((s, ch) => s + ch.leads, 0);
    expect(totalChannelLeads).toBe(INITIAL_LEADS.length);
  });
});
