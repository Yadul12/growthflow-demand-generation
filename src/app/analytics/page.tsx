'use client';

import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Filter } from 'lucide-react';
import { useGrowthFlow } from '@/context/GrowthFlowContext';
import {
  computeChannelPerformance,
  computeFunnelMetrics,
} from '@/lib/analytics/metrics';
import { CAMPAIGN_CHANNELS, CampaignChannel } from '@/types/domain';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input, Select } from '@/components/ui/input';
import { formatCurrency, formatNumber, formatPercent } from '@/lib/utils';

export default function FunnelAnalyticsPage() {
  const { workspace } = useGrowthFlow();

  const [campaignId, setCampaignId] = useState<string>('ALL');
  const [channel, setChannel] = useState<CampaignChannel | 'ALL'>('ALL');
  const [industry, setIndustry] = useState<string>('ALL');
  const [dateFrom, setDateFrom] = useState<string>('');
  const [dateTo, setDateTo] = useState<string>('');

  const industries = useMemo(() => {
    const set = new Set(workspace.leads.map((l) => l.industry));
    return Array.from(set).sort();
  }, [workspace.leads]);

  const filters = useMemo(
    () => ({ campaignId, channel, industry, dateFrom, dateTo }),
    [campaignId, channel, industry, dateFrom, dateTo]
  );

  const funnel = useMemo(
    () => computeFunnelMetrics(workspace.leads, workspace.campaigns, filters),
    [workspace.leads, workspace.campaigns, filters]
  );

  const channelPerf = useMemo(
    () => computeChannelPerformance(workspace.leads, workspace.campaigns, filters),
    [workspace.leads, workspace.campaigns, filters]
  );

  const funnelStages = [
    { stage: 'Visitors', count: funnel.visitors, conv: '100%' },
    { stage: 'Leads', count: funnel.totalLeads, conv: `${formatPercent(funnel.visitorToLeadPct, 2)} from Visitors` },
    { stage: 'MQLs', count: funnel.mqls, conv: `${formatPercent(funnel.leadToMqlPct)} from Leads` },
    { stage: 'SQLs', count: funnel.sqls, conv: `${formatPercent(funnel.mqlToSqlPct)} from MQLs` },
    { stage: 'Opportunities', count: funnel.opportunities, conv: `${formatPercent(funnel.sqlToOpportunityPct)} from SQLs` },
    { stage: 'Customers (Won)', count: funnel.customers, conv: `${formatPercent(funnel.opportunityToCustomerPct)} from Opps` },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Badge variant="navy" className="mb-1">
            Module 10 • Marketing Funnel Analytics
          </Badge>
          <h1 className="text-2xl font-bold text-navy-900 tracking-tight">
            Full-Funnel Conversion, Unit Economics &amp; Attribution
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Visitors → Leads → MQLs → SQLs → Opportunities → Customers with interactive date, campaign, channel, and industry filters.
          </p>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-navy-900 mb-3">
            <Filter className="h-3.5 w-3.5 text-cobalt-600" />
            Filter Funnel Scope
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 text-xs">
            <Select value={campaignId} onChange={(e) => setCampaignId(e.target.value)}>
              <option value="ALL">All Campaigns</option>
              {workspace.campaigns.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
            <Select
              value={channel}
              onChange={(e) => setChannel(e.target.value as CampaignChannel | 'ALL')}
            >
              <option value="ALL">All Channels</option>
              {CAMPAIGN_CHANNELS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
            <Select value={industry} onChange={(e) => setIndustry(e.target.value)}>
              <option value="ALL">All Industries</option>
              {industries.map((ind) => (
                <option key={ind} value={ind}>
                  {ind}
                </option>
              ))}
            </Select>
            <Input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              title="Created from"
            />
            <Input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              title="Created to"
            />
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setCampaignId('ALL');
                setChannel('ALL');
                setIndustry('ALL');
                setDateFrom('');
                setDateTo('');
              }}
            >
              Reset Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Unit Economics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {[
          { label: 'Cost Per Lead (CPL)', value: formatCurrency(funnel.cpl) },
          { label: 'Customer Acquisition Cost', value: formatCurrency(funnel.cac) },
          { label: 'Pipeline Value', value: formatCurrency(funnel.pipelineValue) },
          { label: 'Won Revenue', value: formatCurrency(funnel.wonRevenue) },
          { label: 'Campaign ROI', value: formatPercent(funnel.campaignRoiPct) },
        ].map((item) => (
          <Card key={item.label}>
            <CardContent className="p-4">
              <div className="text-xs text-slate-500">{item.label}</div>
              <div className="mt-1.5 text-xl font-bold text-navy-900 tabular-nums">
                {item.value}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Funnel Visualization & Stage Conversion */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>6-Stage Demand Generation Funnel</CardTitle>
            <CardDescription>Stage counts and step-to-step conversion rates</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {funnelStages.map((s, idx) => {
              const barPct =
                idx === 0
                  ? 100
                  : funnel.totalLeads > 0
                    ? Math.max(8, Math.round((s.count / Math.max(1, funnel.totalLeads)) * 100))
                    : 8;
              return (
                <div key={s.stage} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-navy-900">{s.stage}</span>
                    <span className="text-slate-600">
                      <strong className="text-navy-900 tabular-nums">
                        {formatNumber(s.count)}
                      </strong>{' '}
                      • {s.conv}
                    </span>
                  </div>
                  <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-navy-900 to-cobalt-600"
                      style={{ width: `${idx === 0 ? 100 : barPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Channel Pipeline &amp; Lead Efficiency</CardTitle>
            <CardDescription>Pipeline generated across acquisition channels</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={channelPerf} margin={{ top: 10, right: 20, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="channel" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="pipelineValue" name="Pipeline (USD)" fill="#2563EB" radius={[4, 4, 0, 0]} />
                <Bar dataKey="spent" name="Spend (USD)" fill="#0F1E3A" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
