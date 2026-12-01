import { NextRequest, NextResponse } from 'next/server';
import { getWorkspaceSnapshot } from '@/lib/data/repository';
import {
  computeCampaignFunnels,
  computeChannelPerformance,
  computeFunnelMetrics,
  computeLeadSourceBreakdown,
} from '@/lib/analytics/metrics';
import { toCsv } from '@/lib/validation/lead';

export async function GET(request: NextRequest) {
  const type = request.nextUrl.searchParams.get('type') || 'campaign';
  const snapshot = await getWorkspaceSnapshot();

  let csv = '';
  let fileName = `growthflow-${type}-report.csv`;

  if (type === 'campaign') {
    const rows = computeCampaignFunnels(snapshot.leads, snapshot.campaigns);
    csv = toCsv(
      [
        'Campaign ID',
        'Campaign Name',
        'Channel',
        'Status',
        'Budget (USD)',
        'Spent (USD)',
        'Visitors',
        'Leads',
        'MQLs',
        'SQLs',
        'Opportunities',
        'Customers',
        'Pipeline Value (USD)',
        'CPL (USD)',
        'ROI (%)',
      ],
      rows.map((r) => [
        r.campaignId,
        r.campaignName,
        r.channel,
        r.status,
        r.budget,
        r.spent,
        r.visitors,
        r.leads,
        r.mqls,
        r.sqls,
        r.opportunities,
        r.customers,
        r.pipelineValue,
        r.cpl.toFixed(2),
        r.roiPct.toFixed(1),
      ])
    );
  } else if (type === 'qualification') {
    csv = toCsv(
      [
        'Lead ID',
        'Name',
        'Company',
        'Work Email',
        'Designation',
        'Industry',
        'Fit Score',
        'MQL Eligible',
        'CRM Stage',
        'Mode',
        'Recommended Next Action',
        'Reasoning',
      ],
      snapshot.leads.map((l) => [
        l.id,
        l.name,
        l.company,
        l.workEmail,
        l.designation,
        l.industry,
        l.fitScore,
        l.isMql ? 'Yes' : 'No',
        l.crmStage,
        l.qualificationMode,
        l.recommendedNextAction,
        l.qualificationReasoning,
      ])
    );
  } else if (type === 'source') {
    const channels = computeChannelPerformance(snapshot.leads, snapshot.campaigns);
    const sources = computeLeadSourceBreakdown(snapshot.leads);
    csv = toCsv(
      [
        'Dimension',
        'Name',
        'Visitors',
        'Leads',
        'MQLs',
        'SQLs',
        'Opportunities',
        'Customers',
        'Spent (USD)',
        'CPL (USD)',
        'Pipeline (USD)',
      ],
      [
        ...channels.map((c) => [
          'Channel',
          c.channel,
          c.visitors,
          c.leads,
          c.mqls,
          c.sqls,
          c.opportunities,
          c.customers,
          c.spent,
          c.cpl.toFixed(2),
          c.pipelineValue,
        ]),
        ...sources.map((s) => [
          'Capture Source',
          s.source,
          '-',
          s.count,
          '-',
          '-',
          '-',
          '-',
          '-',
          '-',
          '-',
        ]),
      ]
    );
  } else if (type === 'funnel') {
    const f = computeFunnelMetrics(snapshot.leads, snapshot.campaigns);
    csv = toCsv(
      ['Stage / Metric', 'Count / Value', 'Conversion / Benchmark'],
      [
        ['Visitors', f.visitors, '100.0%'],
        ['Leads', f.totalLeads, `${f.visitorToLeadPct.toFixed(2)}% Visitor-to-Lead`],
        ['MQLs', f.mqls, `${f.leadToMqlPct.toFixed(1)}% Lead-to-MQL`],
        ['SQLs', f.sqls, `${f.mqlToSqlPct.toFixed(1)}% MQL-to-SQL`],
        ['Opportunities', f.opportunities, `${f.sqlToOpportunityPct.toFixed(1)}% SQL-to-Opportunity`],
        ['Customers', f.customers, `${f.opportunityToCustomerPct.toFixed(1)}% Opp-to-Customer`],
        ['Campaign Expenditure (USD)', f.totalSpent, '-'],
        ['CPL (USD)', f.cpl.toFixed(2), '-'],
        ['CAC (USD)', f.cac.toFixed(2), '-'],
        ['Pipeline Value (USD)', f.pipelineValue, '-'],
        ['Won Revenue (USD)', f.wonRevenue, '-'],
        ['Campaign ROI (%)', `${f.campaignRoiPct.toFixed(1)}%`, '-'],
      ]
    );
  } else if (type === 'automation') {
    csv = toCsv(
      ['Execution ID', 'Workflow', 'Lead Email', 'Mode', 'Status', 'Duration (ms)', 'Timestamp'],
      snapshot.workflowExecutions.map((w) => [
        w.id,
        w.workflowName,
        w.leadEmail || '-',
        w.executionMode,
        w.status,
        w.durationMs,
        w.createdAt,
      ])
    );
  } else {
    fileName = 'growthflow-campaign-report.csv';
    csv = 'Unsupported report type';
  }

  return new NextResponse(csv, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${fileName}"`,
    },
  });
}
