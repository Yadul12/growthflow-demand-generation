'use client';

import React, { useState } from 'react';
import {
  CheckCircle2,
  Download,
  Link2,
  Search,
  Upload,
  UserPlus,
  Webhook,
} from 'lucide-react';
import { useGrowthFlow } from '@/context/GrowthFlowContext';
import { CAMPAIGN_CHANNELS, CampaignChannel, CaptureSource, ConsentStatus } from '@/types/domain';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input, Select, Textarea } from '@/components/ui/input';

const SAMPLE_CSV = `company,work_email,name,designation,country,industry,company_size,acquisition_channel,campaign_id,consent_status,stated_pain_point,buying_intent
Horizon Foods Ltd,mehul.shah@horizonfoods.example,Mehul Shah,VP Sales,India,Food & Beverage,420 reps / 30000 outlets,LinkedIn,cmp-linkedin-cso,opted_in,Need better general trade SKU assortment,High
Oasis Personal Care,claire.martin@oasispersonal.example,Claire Martin,CIO / CTO,France,Personal Care & Home Care,310 reps / 19000 outlets,Email,cmp-email-cio,opted_in,SAP DMS integration without ERP replacement,High`;

export default function LeadCapturePage() {
  const { workspace, captureLead, importLeadsCsv, updateLead } = useGrowthFlow();
  const [activeTab, setActiveTab] = useState<'directory' | 'capture' | 'csv' | 'utm' | 'webhook'>('directory');
  const [search, setSearch] = useState('');

  // Manual Capture Form
  const [formState, setFormState] = useState({
    name: '',
    workEmail: '',
    company: '',
    designation: 'VP Sales',
    country: 'India',
    industry: 'FMCG',
    companySize: '300 reps / 22,000 outlets',
    acquisitionChannel: 'LinkedIn' as CampaignChannel,
    captureSource: 'demo_form' as CaptureSource,
    campaignId: workspace.campaigns[0]?.id || 'cmp-linkedin-cso',
    utmSource: 'linkedin',
    utmMedium: 'paid_social',
    utmCampaign: 'q4_cso_abm',
    consentStatus: 'opted_in' as ConsentStatus,
    statedPainPoint: '',
    buyingIntentSignal: 'High' as 'High' | 'Medium' | 'Low',
  });
  const [captureMsg, setCaptureMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // CSV State
  const [csvText, setCsvText] = useState(SAMPLE_CSV);
  const [csvReport, setCsvReport] = useState<{
    importedCount: number;
    duplicateCount: number;
    errorCount: number;
    errors: { rowNumber: number; message: string }[];
  } | null>(null);

  // UTM Builder State
  const [utmParams, setUtmParams] = useState({
    variant: 'variant_a',
    channel: 'LinkedIn',
    campaignId: 'cmp-linkedin-cso',
    utmSource: 'linkedin',
    utmMedium: 'sponsored_content',
    utmCampaign: 'cso_abm_dec',
  });

  // Webhook Tester State
  const [webhookPayload, setWebhookPayload] = useState(
    JSON.stringify(
      {
        company: 'Pacific Bottling Co',
        workEmail: 'ravi.nair@pacificbottling.example',
        name: 'Ravi Nair',
        designation: 'Head of Distribution',
        country: 'Singapore',
        industry: 'Food & Beverage',
        companySize: '500 reps / 38,000 outlets',
        campaignId: 'cmp-webinar-gt',
        consentStatus: 'opted_in',
        statedPainPoint: 'Automating sub-distributor replenishment orders',
        buyingIntentSignal: 'High',
      },
      null,
      2
    )
  );
  const [webhookResponse, setWebhookResponse] = useState<string | null>(null);

  const filteredLeads = workspace.leads.filter((l) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      l.name.toLowerCase().includes(q) ||
      l.company.toLowerCase().includes(q) ||
      l.workEmail.toLowerCase().includes(q) ||
      l.industry.toLowerCase().includes(q)
    );
  });

  const handleCaptureSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCaptureMsg(null);
    const res = await captureLead({
      ...formState,
      owner: 'Unassigned',
      dealValue: 60000,
      engagementActions: formState.captureSource === 'demo_form' ? 4 : 2,
      notes: `Captured via ${formState.captureSource}`,
    });
    if (res.ok && res.lead) {
      setCaptureMsg({
        ok: true,
        text: `Lead "${res.lead.name}" created, scored ${res.lead.fitScore}/100, assigned to ${res.lead.owner}, and logged via Workflows A & B.`,
      });
      setFormState((prev) => ({ ...prev, name: '', workEmail: '', company: '', statedPainPoint: '' }));
    } else {
      setCaptureMsg({ ok: false, text: res.error || 'Capture failed' });
    }
  };

  const handleCsvImport = async () => {
    const report = await importLeadsCsv(csvText);
    setCsvReport(report);
  };

  const handleWebhookTest = async () => {
    setWebhookResponse(null);
    const res = await fetch('/api/webhooks/lead-capture', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: webhookPayload,
    });
    const json = await res.json();
    setWebhookResponse(JSON.stringify({ httpStatus: res.status, ...json }, null, 2));
  };

  const generatedUtmUrl = `${
    typeof window !== 'undefined' ? window.location.origin : ''
  }/landing?variant=${utmParams.variant}&channel=${encodeURIComponent(
    utmParams.channel
  )}&campaign_id=${encodeURIComponent(utmParams.campaignId)}&utm_source=${encodeURIComponent(
    utmParams.utmSource
  )}&utm_medium=${encodeURIComponent(utmParams.utmMedium)}&utm_campaign=${encodeURIComponent(
    utmParams.utmCampaign
  )}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Badge variant="navy" className="mb-1">
            Module 4 • Lead Capture Engine
          </Badge>
          <h1 className="text-2xl font-bold text-navy-900 tracking-tight">
            Multi-Channel Lead Capture, Attribution &amp; Deduplication
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Capture leads via forms, webinar registrations, CSV bulk import, UTM links, or external webhooks with strict email validation and duplicate detection.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: 'directory', label: `Lead Directory (${workspace.leads.length})`, icon: Search },
          { id: 'capture', label: 'Demo & Webinar Form', icon: UserPlus },
          { id: 'csv', label: 'CSV Import', icon: Upload },
          { id: 'utm', label: 'UTM Campaign Links', icon: Link2 },
          { id: 'webhook', label: 'External Webhook Tester', icon: Webhook },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <Button
              key={tab.id}
              variant={active ? 'navy' : 'outline'}
              size="sm"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </Button>
          );
        })}
      </div>

      {activeTab === 'directory' && (
        <Card>
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle>Captured Leads &amp; Attribution Table</CardTitle>
              <CardDescription>
                Sample records use RFC 2606 <code>.example</code> domains and are labeled Simulated.
              </CardDescription>
            </div>
            <Input
              className="w-64"
              placeholder="Search name, company, email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-left text-slate-500">
                  <th className="py-2 pr-3 font-semibold">Lead &amp; Email</th>
                  <th className="py-2 px-3 font-semibold">Company &amp; Role</th>
                  <th className="py-2 px-3 font-semibold">Channel / Source</th>
                  <th className="py-2 px-3 font-semibold">UTM / Campaign</th>
                  <th className="py-2 px-3 font-semibold">Consent</th>
                  <th className="py-2 px-3 font-semibold">Score</th>
                  <th className="py-2 pl-3 font-semibold">Owner &amp; Stage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredLeads.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50">
                    <td className="py-2.5 pr-3">
                      <div className="font-semibold text-navy-900">{l.name}</div>
                      <div className="text-[11px] font-mono text-slate-500">{l.workEmail}</div>
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-medium text-slate-800">{l.company}</div>
                      <div className="text-[11px] text-slate-500">
                        {l.designation} • {l.industry} ({l.country})
                      </div>
                    </td>
                    <td className="py-2.5 px-3">
                      <Badge variant="cobalt">{l.acquisitionChannel}</Badge>
                      <div className="mt-1 text-[11px] text-slate-500 capitalize">
                        {l.captureSource.replace('_', ' ')}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-[11px] text-slate-600">
                      <div>{l.campaignId}</div>
                      <div className="text-slate-400">
                        {l.utmSource}/{l.utmMedium}
                      </div>
                    </td>
                    <td className="py-2.5 px-3">
                      <Select
                        className="h-7 text-[11px] w-28"
                        value={l.consentStatus}
                        onChange={(e) =>
                          void updateLead(l.id, {
                            consentStatus: e.target.value as ConsentStatus,
                          })
                        }
                      >
                        <option value="opted_in">Opted In</option>
                        <option value="pending">Pending</option>
                        <option value="opted_out">Opted Out</option>
                      </Select>
                    </td>
                    <td className="py-2.5 px-3">
                      <Badge variant={l.isMql ? 'emerald' : 'amber'}>{l.fitScore}/100</Badge>
                    </td>
                    <td className="py-2.5 pl-3">
                      <div className="font-medium text-navy-900">{l.crmStage}</div>
                      <div className="text-[11px] text-slate-500">{l.owner}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {activeTab === 'capture' && (
        <Card>
          <CardHeader>
            <CardTitle>Demo Request &amp; Webinar Registration Capture</CardTitle>
            <CardDescription>
              Automatically validates work email, blocks duplicate emails (HTTP 409), qualifies via 7-factor scoring, and assigns an owner.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={(e) => void handleCaptureSubmit(e)} className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Full Name *</label>
                <Input required value={formState.name} onChange={(e) => setFormState({ ...formState, name: e.target.value })} placeholder="e.g. Priya Verma" />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Work Email * (demo .example)</label>
                <Input required type="email" value={formState.workEmail} onChange={(e) => setFormState({ ...formState, workEmail: e.target.value })} placeholder="priya@acmecpg.example" />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Company *</label>
                <Input required value={formState.company} onChange={(e) => setFormState({ ...formState, company: e.target.value })} placeholder="Acme CPG Pvt Ltd" />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Designation *</label>
                <Input required value={formState.designation} onChange={(e) => setFormState({ ...formState, designation: e.target.value })} />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Industry *</label>
                <Input required value={formState.industry} onChange={(e) => setFormState({ ...formState, industry: e.target.value })} />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Country *</label>
                <Input required value={formState.country} onChange={(e) => setFormState({ ...formState, country: e.target.value })} />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Capture Source</label>
                <Select
                  value={formState.captureSource}
                  onChange={(e) =>
                    setFormState({ ...formState, captureSource: e.target.value as CaptureSource })
                  }
                >
                  <option value="demo_form">Demo Request Form</option>
                  <option value="webinar">Webinar Registration</option>
                  <option value="landing_page">Landing Page</option>
                  <option value="campaign_link">Campaign Link</option>
                </Select>
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Acquisition Channel</label>
                <Select
                  value={formState.acquisitionChannel}
                  onChange={(e) =>
                    setFormState({ ...formState, acquisitionChannel: e.target.value as CampaignChannel })
                  }
                >
                  {CAMPAIGN_CHANNELS.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Campaign ID</label>
                <Select
                  value={formState.campaignId}
                  onChange={(e) => setFormState({ ...formState, campaignId: e.target.value })}
                >
                  {workspace.campaigns.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Consent Status</label>
                <Select
                  value={formState.consentStatus}
                  onChange={(e) =>
                    setFormState({ ...formState, consentStatus: e.target.value as ConsentStatus })
                  }
                >
                  <option value="opted_in">Opted In</option>
                  <option value="pending">Pending</option>
                  <option value="opted_out">Opted Out</option>
                </Select>
              </div>
              <div className="md:col-span-2">
                <label className="font-semibold text-slate-700 block mb-1">Stated Pain Point</label>
                <Textarea
                  value={formState.statedPainPoint}
                  onChange={(e) => setFormState({ ...formState, statedPainPoint: e.target.value })}
                  placeholder="Describe retail execution, distributor order, or ERP integration need..."
                />
              </div>
              {captureMsg && (
                <div
                  className={`md:col-span-2 rounded-lg p-3 font-medium ${
                    captureMsg.ok
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-rose-50 text-rose-800 border border-rose-200'
                  }`}
                >
                  {captureMsg.text}
                </div>
              )}
              <div className="md:col-span-2">
                <Button type="submit">Capture &amp; Qualify Lead</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {activeTab === 'csv' && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Bulk CSV Lead Import</CardTitle>
              <CardDescription>
                Validates each row, skips duplicate emails, scores new leads, and logs capture workflows.
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const blob = new Blob([SAMPLE_CSV], { type: 'text/csv;charset=utf-8;' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'growthflow-sample-leads.csv';
                a.click();
              }}
            >
              <Download className="h-3.5 w-3.5" /> Download Sample CSV
            </Button>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <Textarea
              className="font-mono min-h-[160px]"
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
            />
            <div className="flex items-center gap-3">
              <Button onClick={() => void handleCsvImport()}>
                <Upload className="h-3.5 w-3.5" /> Run CSV Import
              </Button>
              <input
                type="file"
                accept=".csv"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    void file.text().then(setCsvText);
                  }
                }}
              />
            </div>
            {csvReport && (
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-2">
                <div className="flex items-center gap-2 font-semibold text-navy-900">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Imported: {csvReport.importedCount} • Duplicates Skipped: {csvReport.duplicateCount} • Errors: {csvReport.errorCount}
                </div>
                {csvReport.errors.map((err) => (
                  <div key={`${err.rowNumber}-${err.message}`} className="text-rose-700">
                    Row {err.rowNumber}: {err.message}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {activeTab === 'utm' && (
        <Card>
          <CardHeader>
            <CardTitle>Marketing Campaign Link &amp; UTM Attribution Builder</CardTitle>
            <CardDescription>
              Generate tracked URLs pointing to Landing Page Variant A or B for automatic source attribution.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="font-semibold block mb-1">Landing Variant</label>
                <Select
                  value={utmParams.variant}
                  onChange={(e) => setUtmParams({ ...utmParams, variant: e.target.value })}
                >
                  <option value="variant_a">Variant A (Field Productivity)</option>
                  <option value="variant_b">Variant B (Distribution Intelligence)</option>
                </Select>
              </div>
              <div>
                <label className="font-semibold block mb-1">Channel</label>
                <Select
                  value={utmParams.channel}
                  onChange={(e) => setUtmParams({ ...utmParams, channel: e.target.value })}
                >
                  {CAMPAIGN_CHANNELS.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="font-semibold block mb-1">Campaign</label>
                <Select
                  value={utmParams.campaignId}
                  onChange={(e) => setUtmParams({ ...utmParams, campaignId: e.target.value })}
                >
                  {workspace.campaigns.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="font-semibold block mb-1">utm_source</label>
                <Input value={utmParams.utmSource} onChange={(e) => setUtmParams({ ...utmParams, utmSource: e.target.value })} />
              </div>
              <div>
                <label className="font-semibold block mb-1">utm_medium</label>
                <Input value={utmParams.utmMedium} onChange={(e) => setUtmParams({ ...utmParams, utmMedium: e.target.value })} />
              </div>
              <div>
                <label className="font-semibold block mb-1">utm_campaign</label>
                <Input value={utmParams.utmCampaign} onChange={(e) => setUtmParams({ ...utmParams, utmCampaign: e.target.value })} />
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] break-all">
              {generatedUtmUrl}
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => void navigator.clipboard?.writeText(generatedUtmUrl)}
              >
                Copy Tracked URL
              </Button>
              <a href={generatedUtmUrl} target="_blank" rel="noreferrer">
                <Button size="sm">Open Tracked Landing Page</Button>
              </a>
            </div>
          </CardContent>
        </Card>
      )}

      {activeTab === 'webhook' && (
        <Card>
          <CardHeader>
            <CardTitle>External Form Webhook Endpoint</CardTitle>
            <CardDescription>
              Endpoint: <code>POST /api/webhooks/lead-capture</code> — validates payload, checks duplicate email, qualifies, and stores the lead.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <Textarea
              className="font-mono min-h-[200px]"
              value={webhookPayload}
              onChange={(e) => setWebhookPayload(e.target.value)}
            />
            <Button onClick={() => void handleWebhookTest()}>Send Webhook Test Payload</Button>
            {webhookResponse && (
              <pre className="rounded-lg bg-navy-950 text-emerald-300 p-4 overflow-x-auto text-[11px]">
                {webhookResponse}
              </pre>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
