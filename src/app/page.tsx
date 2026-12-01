'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowRight,
  CheckCircle2,
  DollarSign,
  Eye,
  Filter,
  Target,
  TrendingUp,
  UserCheck,
  Users,
  Workflow,
} from 'lucide-react';
import { useGrowthFlow } from '@/context/GrowthFlowContext';
import {
  computeCampaignFunnels,
  computeChannelPerformance,
  computeFunnelMetrics,
  computeLeadSourceBreakdown,
} from '@/lib/analytics/metrics';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatCurrency, formatNumber, formatPercent } from '@/lib/utils';

const DONUT_COLORS = ['#2563EB', '#059669', '#D97706', '#0F1E3A', '#7C3AED', '#0EA5E9'];

export default function ExecutiveDashboardPage() {
  const { workspace } = useGrowthFlow();
  const { leads, campaigns, workflowExecutions } = workspace;

  const metrics = useMemo(() => computeFunnelMetrics(leads, campaigns), [leads, campaigns]);
  const channelData = useMemo(
    () => computeChannelPerformance(leads, campaigns),
    [leads, campaigns]
  );
  const campaignFunnels = useMemo(
    () => computeCampaignFunnels(leads, campaigns),
    [leads, campaigns]
  );
  const sourceBreakdown = useMemo(() => computeLeadSourceBreakdown(leads), [leads]);

  const simulatedCount = leads.filter((l) => l.isSimulated).length;
  const recentLeads = useMemo(() => leads.slice(0, 6), [leads]);
  const recentRuns = useMemo(() => workflowExecutions.slice(0, 6), [workflowExecutions]);

  const kpis = [
    { label: 'Total Visitors', value: formatNumber(metrics.visitors), icon: Eye, sub: 'Across active & completed campaigns' },
    { label: 'Total Leads', value: formatNumber(metrics.totalLeads), icon: Users, sub: `${formatPercent(metrics.visitorToLeadPct, 2)} visitor-to-lead` },
    { label: 'MQLs', value: formatNumber(metrics.mqls), icon: Filter, sub: `${formatPercent(metrics.leadToMqlPct)} of total leads` },
    { label: 'SQLs', value: formatNumber(metrics.sqls), icon: UserCheck, sub: 'Sales Qualified & above' },
    { label: 'Opportunities', value: formatNumber(metrics.opportunities), icon: Target, sub: `${formatPercent(metrics.sqlToOpportunityPct)} SQL-to-Opp` },
    { label: 'Customers', value: formatNumber(metrics.customers), icon: CheckCircle2, sub: `${formatPercent(metrics.opportunityToCustomerPct)} Opp-to-Win` },
    { label: 'Campaign Expenditure', value: formatCurrency(metrics.totalSpent), icon: DollarSign, sub: `of ${formatCurrency(metrics.totalBudget)} budget` },
    { label: 'Cost per Lead (CPL)', value: formatCurrency(metrics.cpl), icon: DollarSign, sub: 'Actual spend / captured leads' },
    { label: 'Customer Acquisition Cost', value: formatCurrency(metrics.cac), icon: DollarSign, sub: 'Actual spend / Won customers' },
    { label: 'MQL-to-SQL Conversion', value: formatPercent(metrics.mqlToSqlPct), icon: TrendingUp, sub: `${metrics.sqls} SQLs from ${metrics.mqls} MQLs` },
    { label: 'Attributed Pipeline', value: formatCurrency(metrics.pipelineValue), icon: TrendingUp, sub: `${formatCurrency(metrics.wonRevenue)} Won revenue` },
    { label: 'Campaign ROI', value: formatPercent(metrics.campaignRoiPct), icon: TrendingUp, sub: '(Won Revenue - Spend) / Spend' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="navy">Module 1 • Executive Growth Dashboard</Badge>
            <Badge variant="amber">
              {simulatedCount} Seeded Demo Records • {leads.length - simulatedCount} Live Session Captures
            </Badge>
          </div>
          <h1 className="text-2xl font-bold text-navy-900 tracking-tight">
            FMCG/CPG AI Sales Agent — Demand Generation Command Center
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Every KPI below is computed dynamically from your seeded, imported, or captured workspace records. Simulated baseline records are marked clearly.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/landing" target="_blank">
            <Button variant="outline" size="sm">
              Open Landing Page
            </Button>
          </Link>
          <Link href="/leads">
            <Button size="sm">
              Capture / Import Leads <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </div>

      {/* 12 KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.label} className="hover:border-cobalt-500/40 transition-colors">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500">{kpi.label}</span>
                  <div className="rounded-lg bg-slate-100 p-1.5 text-navy-800">
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
                <div className="mt-2 text-2xl font-bold text-navy-900 tabular-nums">
                  {kpi.value}
                </div>
                <div className="mt-1 text-[11px] text-slate-500">{kpi.sub}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Card className="xl:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Acquisition Channel Performance</CardTitle>
                <CardDescription>
                  Leads, MQLs, SQLs, and spend efficiency across active B2B channels (Seeded + Live)
                </CardDescription>
              </div>
              <Badge variant="amber">Simulated Baseline</Badge>
            </div>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={channelData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="channel" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis tick={{ fontSize: 12, fill: '#475569' }} />
                <Tooltip />
                <Bar dataKey="leads" name="Total Leads" fill="#0F1E3A" radius={[4, 4, 0, 0]} />
                <Bar dataKey="mqls" name="MQLs" fill="#2563EB" radius={[4, 4, 0, 0]} />
                <Bar dataKey="sqls" name="SQLs" fill="#059669" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Lead Source Breakdown</CardTitle>
            <CardDescription>Capture channel distribution across {leads.length} leads</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={sourceBreakdown}
                    dataKey="count"
                    nameKey="source"
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={75}
                    paddingAngle={3}
                  >
                    {sourceBreakdown.map((entry, idx) => (
                      <Cell key={entry.source} fill={DONUT_COLORS[idx % DONUT_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 space-y-1.5">
              {sourceBreakdown.map((s, idx) => (
                <div key={s.source} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: DONUT_COLORS[idx % DONUT_COLORS.length] }}
                    />
                    <span className="capitalize text-slate-700">{s.source}</span>
                  </div>
                  <span className="font-semibold text-navy-900 tabular-nums">
                    {s.count} ({formatPercent(s.pct, 0)})
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Campaign-wise Funnel */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Campaign-Wise Funnel Attribution</CardTitle>
            <CardDescription>
              Full-funnel conversion from Visitors → Leads → MQLs → SQLs → Opportunities → Customers
            </CardDescription>
          </div>
          <Link href="/analytics">
            <Button variant="outline" size="sm">
              Deep Funnel Analytics
            </Button>
          </Link>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="py-2.5 pr-4 font-semibold">Campaign</th>
                <th className="py-2.5 px-3 font-semibold">Channel</th>
                <th className="py-2.5 px-3 font-semibold text-right">Visitors</th>
                <th className="py-2.5 px-3 font-semibold text-right">Leads</th>
                <th className="py-2.5 px-3 font-semibold text-right">MQLs</th>
                <th className="py-2.5 px-3 font-semibold text-right">SQLs</th>
                <th className="py-2.5 px-3 font-semibold text-right">Opps</th>
                <th className="py-2.5 px-3 font-semibold text-right">Won</th>
                <th className="py-2.5 px-3 font-semibold text-right">Spend</th>
                <th className="py-2.5 px-3 font-semibold text-right">CPL</th>
                <th className="py-2.5 pl-3 font-semibold text-right">Pipeline</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {campaignFunnels.map((row) => (
                <tr key={row.campaignId} className="hover:bg-slate-50">
                  <td className="py-2.5 pr-4 font-medium text-navy-900">{row.campaignName}</td>
                  <td className="py-2.5 px-3">
                    <Badge variant="cobalt">{row.channel}</Badge>
                  </td>
                  <td className="py-2.5 px-3 text-right tabular-nums">{formatNumber(row.visitors)}</td>
                  <td className="py-2.5 px-3 text-right font-semibold tabular-nums">{row.leads}</td>
                  <td className="py-2.5 px-3 text-right tabular-nums">{row.mqls}</td>
                  <td className="py-2.5 px-3 text-right tabular-nums">{row.sqls}</td>
                  <td className="py-2.5 px-3 text-right tabular-nums">{row.opportunities}</td>
                  <td className="py-2.5 px-3 text-right font-semibold text-emerald-700 tabular-nums">
                    {row.customers}
                  </td>
                  <td className="py-2.5 px-3 text-right tabular-nums">{formatCurrency(row.spent)}</td>
                  <td className="py-2.5 px-3 text-right tabular-nums">{formatCurrency(row.cpl)}</td>
                  <td className="py-2.5 pl-3 text-right font-semibold text-navy-900 tabular-nums">
                    {formatCurrency(row.pipelineValue)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Recent Leads & Workflow Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Leads</CardTitle>
              <CardDescription>Latest captured &amp; qualified FMCG/CPG prospects</CardDescription>
            </div>
            <Link href="/crm">
              <Button variant="ghost" size="sm">
                Open CRM <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {recentLeads.map((lead) => (
              <div
                key={lead.id}
                className="flex items-center justify-between rounded-lg border border-slate-100 p-3 hover:bg-slate-50"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-navy-900 truncate">{lead.name}</span>
                    {lead.isSimulated && (
                      <Badge variant="default" className="text-[10px]">
                        Simulated
                      </Badge>
                    )}
                  </div>
                  <div className="text-xs text-slate-500 truncate">
                    {lead.designation} • {lead.company} ({lead.industry})
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge variant={lead.isMql ? 'emerald' : 'amber'}>Score {lead.fitScore}</Badge>
                  <Badge variant="cobalt">{lead.crmStage}</Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Workflow className="h-4 w-4 text-cobalt-600" />
                Workflow Execution Status
              </CardTitle>
              <CardDescription>
                {workspace.systemStatus.n8nConfigured
                  ? 'Live n8n webhook execution log'
                  : 'Running in Simulation Mode (N8N_WEBHOOK_BASE_URL not configured)'}
              </CardDescription>
            </div>
            <Link href="/automations">
              <Button variant="ghost" size="sm">
                View Workflows <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {recentRuns.map((run) => (
              <div
                key={run.id}
                className="flex items-center justify-between rounded-lg border border-slate-100 p-3"
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-navy-900 truncate">
                    {run.workflowName}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">
                    {run.leadEmail || 'Manual trigger'} • {run.durationMs}ms
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <Badge
                    variant={
                      run.executionMode === 'live_n8n'
                        ? run.status === 'confirmed'
                          ? 'emerald'
                          : 'rose'
                        : 'amber'
                    }
                  >
                    {run.executionMode === 'live_n8n'
                      ? run.status === 'confirmed'
                        ? 'n8n Confirmed'
                        : 'n8n Failed'
                      : 'Simulated Run'}
                  </Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
