import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { WorkspaceSnapshot } from '@/types/domain';
import {
  computeCampaignFunnels,
  computeChannelPerformance,
  computeFunnelMetrics,
} from '@/lib/analytics/metrics';
import { formatCurrency, formatPercent } from '@/lib/utils';

export function exportExecutivePdfReport(workspace: WorkspaceSnapshot): void {
  const doc = new jsPDF();
  const funnel = computeFunnelMetrics(workspace.leads, workspace.campaigns);
  const campaigns = computeCampaignFunnels(workspace.leads, workspace.campaigns);
  const channels = computeChannelPerformance(workspace.leads, workspace.campaigns);

  doc.setFontSize(16);
  doc.setTextColor(11, 21, 40);
  doc.text('GrowthFlow AI — Executive Demand Generation Report', 14, 18);

  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text(
    'Independent Portfolio Prototype inspired by Salescode.ai (AI Sales Agent for FMCG/CPG). Seeded records are labeled Simulated.',
    14,
    25
  );
  doc.text(`Generated: ${new Date().toISOString().slice(0, 19).replace('T', ' ')} UTC`, 14, 30);

  autoTable(doc, {
    startY: 36,
    head: [['Executive Funnel KPI', 'Value', 'Benchmark / Conversion']],
    body: [
      ['Total Visitors', String(funnel.visitors), '100%'],
      ['Total Leads', String(funnel.totalLeads), `${formatPercent(funnel.visitorToLeadPct, 2)} Visitor-to-Lead`],
      ['MQLs', String(funnel.mqls), `${formatPercent(funnel.leadToMqlPct)} Lead-to-MQL`],
      ['SQLs', String(funnel.sqls), `${formatPercent(funnel.mqlToSqlPct)} MQL-to-SQL`],
      ['Opportunities', String(funnel.opportunities), `${formatPercent(funnel.sqlToOpportunityPct)} SQL-to-Opp`],
      ['Customers (Won)', String(funnel.customers), `${formatPercent(funnel.opportunityToCustomerPct)} Opp-to-Win`],
      ['Campaign Expenditure', formatCurrency(funnel.totalSpent), `Budget ${formatCurrency(funnel.totalBudget)}`],
      ['CPL / CAC', `${formatCurrency(funnel.cpl)} / ${formatCurrency(funnel.cac)}`, '-'],
      ['Pipeline / Won Revenue', `${formatCurrency(funnel.pipelineValue)} / ${formatCurrency(funnel.wonRevenue)}`, `ROI ${formatPercent(funnel.campaignRoiPct)}`],
    ],
    headStyles: { fillColor: [11, 21, 40] },
    styles: { fontSize: 8 },
  });

  const afterKpiY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY || 115;

  autoTable(doc, {
    startY: afterKpiY + 8,
    head: [['Campaign', 'Channel', 'Visitors', 'Leads', 'MQLs', 'SQLs', 'Spend', 'Pipeline']],
    body: campaigns.map((c) => [
      c.campaignName,
      c.channel,
      String(c.visitors),
      String(c.leads),
      String(c.mqls),
      String(c.sqls),
      formatCurrency(c.spent),
      formatCurrency(c.pipelineValue),
    ]),
    headStyles: { fillColor: [37, 99, 235] },
    styles: { fontSize: 8 },
  });

  const afterCampaignY =
    (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY || 180;

  autoTable(doc, {
    startY: afterCampaignY + 8,
    head: [['Channel', 'Visitors', 'Leads', 'MQLs', 'SQLs', 'Spend', 'CPL', 'Pipeline']],
    body: channels.map((ch) => [
      ch.channel,
      String(ch.visitors),
      String(ch.leads),
      String(ch.mqls),
      String(ch.sqls),
      formatCurrency(ch.spent),
      formatCurrency(ch.cpl),
      formatCurrency(ch.pipelineValue),
    ]),
    headStyles: { fillColor: [5, 150, 105] },
    styles: { fontSize: 8 },
  });

  doc.save('growthflow-executive-report.pdf');
}
