import {
  CAMPAIGN_CHANNELS,
  Campaign,
  CampaignChannel,
  CrmStage,
  Lead,
} from '@/types/domain';

export interface AnalyticsFilters {
  dateFrom?: string;
  dateTo?: string;
  campaignId?: string;
  channel?: CampaignChannel | 'ALL';
  industry?: string;
}

const SQL_AND_ABOVE_STAGES = new Set<CrmStage>([
  'Sales Qualified',
  'Discovery Scheduled',
  'Demo Scheduled',
  'Opportunity',
  'Won',
]);

const OPPORTUNITY_AND_ABOVE_STAGES = new Set<CrmStage>(['Opportunity', 'Won']);

export interface FunnelMetrics {
  visitors: number;
  totalLeads: number;
  mqls: number;
  sqls: number;
  opportunities: number;
  customers: number;
  totalSpent: number;
  totalBudget: number;
  cpl: number;
  cac: number;
  pipelineValue: number;
  wonRevenue: number;
  campaignRoiPct: number;
  visitorToLeadPct: number;
  leadToMqlPct: number;
  mqlToSqlPct: number;
  sqlToOpportunityPct: number;
  opportunityToCustomerPct: number;
}

export interface ChannelPerformanceRow {
  channel: CampaignChannel;
  visitors: number;
  leads: number;
  mqls: number;
  sqls: number;
  opportunities: number;
  customers: number;
  spent: number;
  cpl: number;
  pipelineValue: number;
}

export interface CampaignFunnelRow {
  campaignId: string;
  campaignName: string;
  channel: CampaignChannel;
  status: Campaign['status'];
  visitors: number;
  leads: number;
  mqls: number;
  sqls: number;
  opportunities: number;
  customers: number;
  spent: number;
  budget: number;
  pipelineValue: number;
  cpl: number;
  roiPct: number;
}

function safeDivide(numerator: number, denominator: number): number {
  if (!denominator || denominator <= 0 || !Number.isFinite(numerator)) return 0;
  return numerator / denominator;
}

export function filterLeadsAndCampaigns(
  leads: Lead[],
  campaigns: Campaign[],
  filters: AnalyticsFilters = {}
): { filteredLeads: Lead[]; filteredCampaigns: Campaign[] } {
  const filteredCampaigns = campaigns.filter((c) => {
    if (filters.campaignId && filters.campaignId !== 'ALL' && c.id !== filters.campaignId) {
      return false;
    }
    if (filters.channel && filters.channel !== 'ALL' && c.channel !== filters.channel) {
      return false;
    }
    return true;
  });

  const allowedCampaignIds = new Set(filteredCampaigns.map((c) => c.id));

  const filteredLeads = leads.filter((l) => {
    if (filters.campaignId && filters.campaignId !== 'ALL' && l.campaignId !== filters.campaignId) {
      return false;
    }
    if (filters.channel && filters.channel !== 'ALL' && l.acquisitionChannel !== filters.channel) {
      return false;
    }
    if (
      filters.industry &&
      filters.industry !== 'ALL' &&
      l.industry.toLowerCase() !== filters.industry.toLowerCase()
    ) {
      return false;
    }
    if (filters.dateFrom && l.createdAt.slice(0, 10) < filters.dateFrom) {
      return false;
    }
    if (filters.dateTo && l.createdAt.slice(0, 10) > filters.dateTo) {
      return false;
    }
    if (
      (filters.campaignId && filters.campaignId !== 'ALL') ||
      (filters.channel && filters.channel !== 'ALL')
    ) {
      if (l.campaignId && !allowedCampaignIds.has(l.campaignId) && filters.campaignId !== 'ALL') {
        return false;
      }
    }
    return true;
  });

  return { filteredLeads, filteredCampaigns };
}

export function isLeadMqlOrAbove(lead: Lead): boolean {
  return (
    lead.isMql ||
    lead.crmStage === 'Marketing Qualified' ||
    SQL_AND_ABOVE_STAGES.has(lead.crmStage)
  );
}

export function isLeadSqlOrAbove(lead: Lead): boolean {
  return SQL_AND_ABOVE_STAGES.has(lead.crmStage);
}

export function isLeadOpportunityOrWon(lead: Lead): boolean {
  return OPPORTUNITY_AND_ABOVE_STAGES.has(lead.crmStage);
}

export function computeFunnelMetrics(
  leads: Lead[],
  campaigns: Campaign[],
  filters: AnalyticsFilters = {}
): FunnelMetrics {
  const { filteredLeads, filteredCampaigns } = filterLeadsAndCampaigns(leads, campaigns, filters);

  const visitors = filteredCampaigns.reduce((sum, c) => sum + (c.visitors || 0), 0);
  const totalSpent = filteredCampaigns.reduce((sum, c) => sum + (c.spent || 0), 0);
  const totalBudget = filteredCampaigns.reduce((sum, c) => sum + (c.budget || 0), 0);

  const totalLeads = filteredLeads.length;
  const mqls = filteredLeads.filter(isLeadMqlOrAbove).length;
  const sqls = filteredLeads.filter(isLeadSqlOrAbove).length;
  const opportunities = filteredLeads.filter(isLeadOpportunityOrWon).length;
  const customers = filteredLeads.filter((l) => l.crmStage === 'Won').length;

  const pipelineValue = filteredLeads
    .filter((l) => isLeadOpportunityOrWon(l))
    .reduce((sum, l) => sum + (l.dealValue || 0), 0);

  const wonRevenue = filteredLeads
    .filter((l) => l.crmStage === 'Won')
    .reduce((sum, l) => sum + (l.dealValue || 0), 0);

  const cpl = safeDivide(totalSpent, totalLeads);
  const cac = safeDivide(totalSpent, customers);
  const campaignRoiPct = totalSpent > 0 ? ((wonRevenue - totalSpent) / totalSpent) * 100 : 0;

  return {
    visitors,
    totalLeads,
    mqls,
    sqls,
    opportunities,
    customers,
    totalSpent,
    totalBudget,
    cpl,
    cac,
    pipelineValue,
    wonRevenue,
    campaignRoiPct,
    visitorToLeadPct: safeDivide(totalLeads, visitors) * 100,
    leadToMqlPct: safeDivide(mqls, totalLeads) * 100,
    mqlToSqlPct: safeDivide(sqls, mqls) * 100,
    sqlToOpportunityPct: safeDivide(opportunities, sqls) * 100,
    opportunityToCustomerPct: safeDivide(customers, opportunities) * 100,
  };
}

export function computeChannelPerformance(
  leads: Lead[],
  campaigns: Campaign[],
  filters: AnalyticsFilters = {}
): ChannelPerformanceRow[] {
  const { filteredLeads, filteredCampaigns } = filterLeadsAndCampaigns(leads, campaigns, filters);

  return CAMPAIGN_CHANNELS.map((channel) => {
    const chCampaigns = filteredCampaigns.filter((c) => c.channel === channel);
    const chLeads = filteredLeads.filter((l) => l.acquisitionChannel === channel);
    const visitors = chCampaigns.reduce((s, c) => s + c.visitors, 0);
    const spent = chCampaigns.reduce((s, c) => s + c.spent, 0);
    const pipelineValue = chLeads
      .filter(isLeadOpportunityOrWon)
      .reduce((s, l) => s + (l.dealValue || 0), 0);

    return {
      channel,
      visitors,
      leads: chLeads.length,
      mqls: chLeads.filter(isLeadMqlOrAbove).length,
      sqls: chLeads.filter(isLeadSqlOrAbove).length,
      opportunities: chLeads.filter(isLeadOpportunityOrWon).length,
      customers: chLeads.filter((l) => l.crmStage === 'Won').length,
      spent,
      cpl: safeDivide(spent, chLeads.length),
      pipelineValue,
    };
  }).filter((row) => row.visitors > 0 || row.leads > 0 || row.spent > 0);
}

export function computeCampaignFunnels(
  leads: Lead[],
  campaigns: Campaign[],
  filters: AnalyticsFilters = {}
): CampaignFunnelRow[] {
  const { filteredLeads, filteredCampaigns } = filterLeadsAndCampaigns(leads, campaigns, filters);

  return filteredCampaigns.map((cmp) => {
    const cmpLeads = filteredLeads.filter((l) => l.campaignId === cmp.id);
    const pipelineValue = cmpLeads
      .filter(isLeadOpportunityOrWon)
      .reduce((s, l) => s + (l.dealValue || 0), 0);
    const wonRevenue = cmpLeads
      .filter((l) => l.crmStage === 'Won')
      .reduce((s, l) => s + (l.dealValue || 0), 0);

    return {
      campaignId: cmp.id,
      campaignName: cmp.name,
      channel: cmp.channel,
      status: cmp.status,
      visitors: cmp.visitors,
      leads: cmpLeads.length,
      mqls: cmpLeads.filter(isLeadMqlOrAbove).length,
      sqls: cmpLeads.filter(isLeadSqlOrAbove).length,
      opportunities: cmpLeads.filter(isLeadOpportunityOrWon).length,
      customers: cmpLeads.filter((l) => l.crmStage === 'Won').length,
      spent: cmp.spent,
      budget: cmp.budget,
      pipelineValue,
      cpl: safeDivide(cmp.spent, cmpLeads.length),
      roiPct: cmp.spent > 0 ? ((wonRevenue - cmp.spent) / cmp.spent) * 100 : 0,
    };
  });
}

export function computeLeadSourceBreakdown(
  leads: Lead[]
): { source: string; count: number; pct: number }[] {
  const counts = new Map<string, number>();
  leads.forEach((l) => {
    const label = l.captureSource.replace('_', ' ');
    counts.set(label, (counts.get(label) || 0) + 1);
  });
  const total = leads.length;
  return Array.from(counts.entries())
    .map(([source, count]) => ({
      source,
      count,
      pct: safeDivide(count, total) * 100,
    }))
    .sort((a, b) => b.count - a.count);
}
