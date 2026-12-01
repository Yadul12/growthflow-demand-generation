'use client';

import React, { useState } from 'react';
import { Calendar, Info, Megaphone, Plus, Trash2 } from 'lucide-react';
import { useGrowthFlow } from '@/context/GrowthFlowContext';
import { CAMPAIGN_CHANNELS, Campaign, CampaignChannel } from '@/types/domain';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input, Select } from '@/components/ui/input';
import { formatCurrency, formatNumber } from '@/lib/utils';

export default function CampaignsPage() {
  const { workspace, createCampaign, updateCampaign, deleteCampaign } = useGrowthFlow();
  const [showCreate, setShowCreate] = useState(false);

  const [form, setForm] = useState({
    name: '',
    channel: 'LinkedIn' as CampaignChannel,
    status: 'Active' as Campaign['status'],
    budget: 15000,
    spent: 0,
    visitors: 0,
    targetAudience: '',
    owner: 'Maya Nair',
    startDate: '2026-12-01',
    endDate: '2026-12-31',
    objective: '',
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await createCampaign(form);
    setShowCreate(false);
    setForm({
      name: '',
      channel: 'LinkedIn',
      status: 'Active',
      budget: 15000,
      spent: 0,
      visitors: 0,
      targetAudience: '',
      owner: 'Maya Nair',
      startDate: '2026-12-01',
      endDate: '2026-12-31',
      objective: '',
    });
  };

  const allScheduledItems = workspace.campaigns.flatMap((c) =>
    c.contentSchedule.map((s) => ({ ...s, campaignName: c.name }))
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Badge variant="navy" className="mb-1">
            Module 9 • Campaign Management
          </Badge>
          <h1 className="text-2xl font-bold text-navy-900 tracking-tight">
            Multi-Channel Campaign Operations &amp; Content Calendar
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Plan budgets, target audiences, ownership, and content schedules across LinkedIn, Email, Search, SEO, Webinars, and Events.
          </p>
        </div>
        <Button onClick={() => setShowCreate(!showCreate)}>
          <Plus className="h-4 w-4" /> New Campaign
        </Button>
      </div>

      {/* Honest Ad Platform Disclosure */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-950">
        <Info className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
        <div>
          <strong>External Ad Platform Status:</strong> Direct OAuth integrations with LinkedIn Campaign Manager and Google Ads are <strong>not connected</strong> in this prototype. Spend, budgets, and visitor counts represent internal planning &amp; seeded demo attribution records.
        </div>
      </div>

      {showCreate && (
        <Card>
          <CardHeader>
            <CardTitle>Create New Demand Gen Campaign</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={(e) => void handleCreate(e)} className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="font-semibold block mb-1">Campaign Name *</label>
                <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Q1 Beverage CSO ABM" />
              </div>
              <div>
                <label className="font-semibold block mb-1">Channel *</label>
                <Select value={form.channel} onChange={(e) => setForm({ ...form, channel: e.target.value as CampaignChannel })}>
                  {CAMPAIGN_CHANNELS.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="font-semibold block mb-1">Owner *</label>
                <Input required value={form.owner} onChange={(e) => setForm({ ...form, owner: e.target.value })} />
              </div>
              <div>
                <label className="font-semibold block mb-1">Budget (USD) *</label>
                <Input type="number" required value={form.budget} onChange={(e) => setForm({ ...form, budget: Number(e.target.value) })} />
              </div>
              <div>
                <label className="font-semibold block mb-1">Start Date *</label>
                <Input type="date" required value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
              </div>
              <div>
                <label className="font-semibold block mb-1">End Date *</label>
                <Input type="date" required value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
              </div>
              <div className="md:col-span-2">
                <label className="font-semibold block mb-1">Target Audience *</label>
                <Input required value={form.targetAudience} onChange={(e) => setForm({ ...form, targetAudience: e.target.value })} placeholder="e.g. Head of Distribution at Tier-1 FMCG companies" />
              </div>
              <div>
                <label className="font-semibold block mb-1">Objective *</label>
                <Input required value={form.objective} onChange={(e) => setForm({ ...form, objective: e.target.value })} placeholder="e.g. Drive 25 MQLs" />
              </div>
              <div className="md:col-span-3 flex gap-2">
                <Button type="submit">Create Campaign</Button>
                <Button type="button" variant="outline" onClick={() => setShowCreate(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Campaign Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {workspace.campaigns.map((c) => {
          const pct = c.budget > 0 ? Math.min(100, Math.round((c.spent / c.budget) * 100)) : 0;
          const leadCount = workspace.leads.filter((l) => l.campaignId === c.id).length;
          return (
            <Card key={c.id} className="flex flex-col justify-between">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <Badge variant="cobalt">{c.channel}</Badge>
                      {c.isSimulated && <Badge variant="amber">Seeded</Badge>}
                    </div>
                    <CardTitle className="text-base">{c.name}</CardTitle>
                  </div>
                  <Select
                    className="h-7 w-28 text-[11px]"
                    value={c.status}
                    onChange={(e) =>
                      void updateCampaign(c.id, { status: e.target.value as Campaign['status'] })
                    }
                  >
                    <option value="Draft">Draft</option>
                    <option value="Active">Active</option>
                    <option value="Paused">Paused</option>
                    <option value="Completed">Completed</option>
                  </Select>
                </div>
                <CardDescription className="mt-1">{c.targetAudience}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-500">Budget Utilization</span>
                    <span className="font-semibold text-navy-900 tabular-nums">
                      {formatCurrency(c.spent)} / {formatCurrency(c.budget)} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full rounded-full bg-cobalt-600" style={{ width: `${pct}%` }} />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 rounded-lg bg-slate-50 p-2.5 text-center">
                  <div>
                    <div className="text-[10px] text-slate-500">Visitors</div>
                    <div className="font-bold text-navy-900">{formatNumber(c.visitors)}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500">Leads</div>
                    <div className="font-bold text-navy-900">{leadCount}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500">Owner</div>
                    <div className="font-semibold text-navy-900 truncate">{c.owner}</div>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-1 text-[11px] text-slate-500">
                  <span>
                    {c.startDate} → {c.endDate}
                  </span>
                  <button
                    type="button"
                    onClick={() => void deleteCampaign(c.id)}
                    className="text-slate-400 hover:text-rose-600"
                    title="Delete campaign"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Campaign Content Calendar */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-cobalt-600" />
            Campaign Content &amp; Execution Calendar
          </CardTitle>
          <CardDescription>Scheduled content drops across active B2B channels</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="py-2 pr-3 font-semibold">Date</th>
                <th className="py-2 px-3 font-semibold">Deliverable</th>
                <th className="py-2 px-3 font-semibold">Campaign</th>
                <th className="py-2 px-3 font-semibold">Channel</th>
                <th className="py-2 px-3 font-semibold">Owner</th>
                <th className="py-2 pl-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {allScheduledItems.map((item) => (
                <tr key={item.id}>
                  <td className="py-2.5 pr-3 font-mono text-slate-600">{item.scheduledDate}</td>
                  <td className="py-2.5 px-3 font-semibold text-navy-900">{item.title}</td>
                  <td className="py-2.5 px-3 text-slate-600">{item.campaignName}</td>
                  <td className="py-2.5 px-3">
                    <Badge variant="cobalt">
                      <Megaphone className="h-3 w-3" />
                      {item.channel}
                    </Badge>
                  </td>
                  <td className="py-2.5 px-3 text-slate-600">{item.owner}</td>
                  <td className="py-2.5 pl-3">
                    <Badge variant={item.status === 'Published (Demo)' ? 'emerald' : 'default'}>
                      {item.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
