'use client';

import React, { useMemo, useState } from 'react';
import { Download, FileSpreadsheet, FileText } from 'lucide-react';
import { useGrowthFlow } from '@/context/GrowthFlowContext';
import {
  computeCampaignFunnels,
  computeChannelPerformance,
  computeFunnelMetrics,
  computeLeadSourceBreakdown,
} from '@/lib/analytics/metrics';
import { exportExecutivePdfReport } from '@/lib/reports/pdf';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatCurrency, formatNumber, formatPercent } from '@/lib/utils';

type ReportType = 'campaign' | 'qualification' | 'source' | 'funnel' | 'automation';

export default function ReportsPage() {
  const { workspace } = useGrowthFlow();
  const [reportType, setReportType] = useState<ReportType>('campaign');

  const campaignRows = useMemo(
    () => computeCampaignFunnels(workspace.leads, workspace.campaigns),
    [workspace.leads, workspace.campaigns]
  );
  const channelRows = useMemo(
    () => computeChannelPerformance(workspace.leads, workspace.campaigns),
    [workspace.leads, workspace.campaigns]
  );
  const sourceRows = useMemo(
    () => computeLeadSourceBreakdown(workspace.leads),
    [workspace.leads]
  );
  const funnel = useMemo(
    () => computeFunnelMetrics(workspace.leads, workspace.campaigns),
    [workspace.leads, workspace.campaigns]
  );

  const reportTabs: { id: ReportType; label: string }[] = [
    { id: 'campaign', label: 'Campaign Report' },
    { id: 'qualification', label: 'Lead Qualification Report' },
    { id: 'source', label: 'Lead-Source Report' },
    { id: 'funnel', label: 'Marketing Funnel Report' },
    { id: 'automation', label: 'Automation Execution Report' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Badge variant="navy" className="mb-1">
            Module 12 • Exports &amp; Reporting
          </Badge>
          <h1 className="text-2xl font-bold text-navy-900 tracking-tight">
            Executive Reports, CSV Exports &amp; PDF Briefing
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Download standardized CSV datasets for all 5 operational reports or generate an Executive PDF Report.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={`/api/reports/export?type=${reportType}`} download>
            <Button variant="outline">
              <FileSpreadsheet className="h-4 w-4" /> Export Current CSV
            </Button>
          </a>
          <Button onClick={() => exportExecutivePdfReport(workspace)}>
            <FileText className="h-4 w-4" /> Download PDF Executive Report
          </Button>
        </div>
      </div>

      {/* Report Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {reportTabs.map((t) => (
          <Button
            key={t.id}
            variant={reportType === t.id ? 'navy' : 'outline'}
            size="sm"
            onClick={() => setReportType(t.id)}
          >
            {t.label}
          </Button>
        ))}
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>{reportTabs.find((t) => t.id === reportType)?.label}</CardTitle>
            <CardDescription>
              Live snapshot from current workspace state (Seeded + Session captures)
            </CardDescription>
          </div>
          <a href={`/api/reports/export?type=${reportType}`} download>
            <Button variant="outline" size="sm">
              <Download className="h-3.5 w-3.5" /> CSV
            </Button>
          </a>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {reportType === 'campaign' && (
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-left text-slate-500">
                  <th className="py-2 pr-3">Campaign</th>
                  <th className="py-2 px-3">Channel</th>
                  <th className="py-2 px-3 text-right">Budget</th>
                  <th className="py-2 px-3 text-right">Spent</th>
                  <th className="py-2 px-3 text-right">Leads</th>
                  <th className="py-2 px-3 text-right">MQLs</th>
                  <th className="py-2 px-3 text-right">SQLs</th>
                  <th className="py-2 px-3 text-right">CPL</th>
                  <th className="py-2 pl-3 text-right">Pipeline</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {campaignRows.map((r) => (
                  <tr key={r.campaignId}>
                    <td className="py-2.5 pr-3 font-semibold text-navy-900">{r.campaignName}</td>
                    <td className="py-2.5 px-3">{r.channel}</td>
                    <td className="py-2.5 px-3 text-right">{formatCurrency(r.budget)}</td>
                    <td className="py-2.5 px-3 text-right">{formatCurrency(r.spent)}</td>
                    <td className="py-2.5 px-3 text-right">{r.leads}</td>
                    <td className="py-2.5 px-3 text-right">{r.mqls}</td>
                    <td className="py-2.5 px-3 text-right">{r.sqls}</td>
                    <td className="py-2.5 px-3 text-right">{formatCurrency(r.cpl)}</td>
                    <td className="py-2.5 pl-3 text-right font-semibold">{formatCurrency(r.pipelineValue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {reportType === 'qualification' && (
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-left text-slate-500">
                  <th className="py-2 pr-3">Lead</th>
                  <th className="py-2 px-3">Company</th>
                  <th className="py-2 px-3">Designation</th>
                  <th className="py-2 px-3">Industry</th>
                  <th className="py-2 px-3">Score</th>
                  <th className="py-2 px-3">MQL</th>
                  <th className="py-2 pl-3">Next Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {workspace.leads.map((l) => (
                  <tr key={l.id}>
                    <td className="py-2.5 pr-3 font-semibold text-navy-900">{l.name}</td>
                    <td className="py-2.5 px-3">{l.company}</td>
                    <td className="py-2.5 px-3">{l.designation}</td>
                    <td className="py-2.5 px-3">{l.industry}</td>
                    <td className="py-2.5 px-3 font-bold">{l.fitScore}</td>
                    <td className="py-2.5 px-3">{l.isMql ? 'Yes' : 'No'}</td>
                    <td className="py-2.5 pl-3 text-slate-600">{l.recommendedNextAction}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {reportType === 'source' && (
            <div className="space-y-6">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-left text-slate-500">
                    <th className="py-2 pr-3">Channel</th>
                    <th className="py-2 px-3 text-right">Visitors</th>
                    <th className="py-2 px-3 text-right">Leads</th>
                    <th className="py-2 px-3 text-right">MQLs</th>
                    <th className="py-2 px-3 text-right">Spend</th>
                    <th className="py-2 pl-3 text-right">CPL</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {channelRows.map((c) => (
                    <tr key={c.channel}>
                      <td className="py-2.5 pr-3 font-semibold text-navy-900">{c.channel}</td>
                      <td className="py-2.5 px-3 text-right">{formatNumber(c.visitors)}</td>
                      <td className="py-2.5 px-3 text-right">{c.leads}</td>
                      <td className="py-2.5 px-3 text-right">{c.mqls}</td>
                      <td className="py-2.5 px-3 text-right">{formatCurrency(c.spent)}</td>
                      <td className="py-2.5 pl-3 text-right">{formatCurrency(c.cpl)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {sourceRows.map((s) => (
                  <div key={s.source} className="rounded-lg border border-slate-200 p-3 text-xs">
                    <div className="capitalize text-slate-500">{s.source}</div>
                    <div className="mt-1 font-bold text-navy-900">
                      {s.count} leads ({formatPercent(s.pct, 0)})
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {reportType === 'funnel' && (
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-left text-slate-500">
                  <th className="py-2 pr-3">Stage / Metric</th>
                  <th className="py-2 px-3 text-right">Count / Value</th>
                  <th className="py-2 pl-3 text-right">Conversion / Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr><td className="py-2.5 pr-3 font-semibold">Visitors</td><td className="py-2.5 px-3 text-right">{formatNumber(funnel.visitors)}</td><td className="py-2.5 pl-3 text-right">100%</td></tr>
                <tr><td className="py-2.5 pr-3 font-semibold">Leads</td><td className="py-2.5 px-3 text-right">{funnel.totalLeads}</td><td className="py-2.5 pl-3 text-right">{formatPercent(funnel.visitorToLeadPct, 2)} Visitor-to-Lead</td></tr>
                <tr><td className="py-2.5 pr-3 font-semibold">MQLs</td><td className="py-2.5 px-3 text-right">{funnel.mqls}</td><td className="py-2.5 pl-3 text-right">{formatPercent(funnel.leadToMqlPct)} Lead-to-MQL</td></tr>
                <tr><td className="py-2.5 pr-3 font-semibold">SQLs</td><td className="py-2.5 px-3 text-right">{funnel.sqls}</td><td className="py-2.5 pl-3 text-right">{formatPercent(funnel.mqlToSqlPct)} MQL-to-SQL</td></tr>
                <tr><td className="py-2.5 pr-3 font-semibold">Opportunities</td><td className="py-2.5 px-3 text-right">{funnel.opportunities}</td><td className="py-2.5 pl-3 text-right">{formatPercent(funnel.sqlToOpportunityPct)} SQL-to-Opp</td></tr>
                <tr><td className="py-2.5 pr-3 font-semibold">Customers (Won)</td><td className="py-2.5 px-3 text-right">{funnel.customers}</td><td className="py-2.5 pl-3 text-right">{formatPercent(funnel.opportunityToCustomerPct)} Opp-to-Customer</td></tr>
                <tr><td className="py-2.5 pr-3 font-semibold">CPL / CAC</td><td className="py-2.5 px-3 text-right">{formatCurrency(funnel.cpl)} / {formatCurrency(funnel.cac)}</td><td className="py-2.5 pl-3 text-right">Spend {formatCurrency(funnel.totalSpent)}</td></tr>
                <tr><td className="py-2.5 pr-3 font-semibold">Pipeline / ROI</td><td className="py-2.5 px-3 text-right">{formatCurrency(funnel.pipelineValue)}</td><td className="py-2.5 pl-3 text-right">{formatPercent(funnel.campaignRoiPct)} ROI</td></tr>
              </tbody>
            </table>
          )}

          {reportType === 'automation' && (
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-left text-slate-500">
                  <th className="py-2 pr-3">Workflow</th>
                  <th className="py-2 px-3">Lead</th>
                  <th className="py-2 px-3">Mode</th>
                  <th className="py-2 px-3">Status</th>
                  <th className="py-2 pl-3 text-right">Duration</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {workspace.workflowExecutions.map((w) => (
                  <tr key={w.id}>
                    <td className="py-2.5 pr-3 font-semibold text-navy-900">{w.workflowName}</td>
                    <td className="py-2.5 px-3 font-mono">{w.leadEmail || '-'}</td>
                    <td className="py-2.5 px-3">{w.executionMode}</td>
                    <td className="py-2.5 px-3">{w.status}</td>
                    <td className="py-2.5 pl-3 text-right">{w.durationMs}ms</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
