'use client';

import React, { useState } from 'react';
import { Bot, RefreshCw, Save, ShieldAlert } from 'lucide-react';
import { useGrowthFlow } from '@/context/GrowthFlowContext';
import { QualificationModel } from '@/types/domain';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function QualificationPage() {
  const { workspace, updateQualificationModel, rescoreAllOrOne } = useGrowthFlow();
  const [modelDraft, setModelDraft] = useState<QualificationModel>(workspace.qualificationModel);
  const [selectedLeadId, setSelectedLeadId] = useState<string>(workspace.leads[0]?.id || '');
  const [busy, setBusy] = useState(false);

  const selectedLead =
    workspace.leads.find((l) => l.id === selectedLeadId) || workspace.leads[0];

  const weightTotal =
    modelDraft.weights.industryFit +
    modelDraft.weights.enterpriseSuitability +
    modelDraft.weights.personaRelevance +
    modelDraft.weights.businessNeed +
    modelDraft.weights.engagementLevel +
    modelDraft.weights.buyingIntent +
    modelDraft.weights.dataCompleteness;

  const handleSaveAndRescoreAll = async () => {
    setBusy(true);
    await updateQualificationModel(modelDraft);
    await rescoreAllOrOne();
    setBusy(false);
  };

  const handleRescoreSingle = async (id: string) => {
    setBusy(true);
    await rescoreAllOrOne(id);
    setBusy(false);
  };

  const breakdownRows = selectedLead
    ? [
        { label: 'Company-Industry Fit', val: selectedLead.qualificationBreakdown.industryFit, max: modelDraft.weights.industryFit },
        { label: 'Enterprise Suitability (Supplied)', val: selectedLead.qualificationBreakdown.enterpriseSuitability, max: modelDraft.weights.enterpriseSuitability },
        { label: 'Buyer Persona Relevance', val: selectedLead.qualificationBreakdown.personaRelevance, max: modelDraft.weights.personaRelevance },
        { label: 'Potential Business Need', val: selectedLead.qualificationBreakdown.businessNeed, max: modelDraft.weights.businessNeed },
        { label: 'Engagement Level', val: selectedLead.qualificationBreakdown.engagementLevel, max: modelDraft.weights.engagementLevel },
        { label: 'Buying Intent', val: selectedLead.qualificationBreakdown.buyingIntent, max: modelDraft.weights.buyingIntent },
        { label: 'Data Completeness & Consent', val: selectedLead.qualificationBreakdown.dataCompleteness, max: modelDraft.weights.dataCompleteness },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Badge variant="navy" className="mb-1">
            Module 5 • AI Lead Enrichment &amp; Qualification
          </Badge>
          <h1 className="text-2xl font-bold text-navy-900 tracking-tight">
            7-Factor ICP Qualification &amp; Editable Scoring Model
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Evaluates fit strictly from supplied prospect attributes—zero fabricated company facts. Uses{' '}
            {workspace.systemStatus.llmConfigured
              ? `Live LLM (${workspace.systemStatus.llmProvider.toUpperCase()})`
              : 'Deterministic Rule-Based Fallback'}
            .
          </p>
        </div>
      </div>

      {/* Zero Fabrication Guardrail Banner */}
      <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-emerald-950">
        <ShieldAlert className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
        <div>
          <strong>Data Integrity Guardrail:</strong> Qualification scores and reasoning are computed exclusively from supplied lead fields (industry, role, stated scale, email domain, pain point, engagement, consent). No external company revenue or headcount is fabricated.
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Editable Scoring Model */}
        <Card className="xl:col-span-5">
          <CardHeader>
            <CardTitle>Editable Scoring Model</CardTitle>
            <CardDescription>
              Adjust factor weights (current sum: <strong>{weightTotal}</strong>; auto-normalized to 100) and MQL/SQL thresholds.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">MQL Threshold</label>
                <Input
                  type="number"
                  min={0}
                  max={100}
                  value={modelDraft.mqlThreshold}
                  onChange={(e) =>
                    setModelDraft({ ...modelDraft, mqlThreshold: Number(e.target.value) })
                  }
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">SQL Threshold</label>
                <Input
                  type="number"
                  min={0}
                  max={100}
                  value={modelDraft.sqlThreshold}
                  onChange={(e) =>
                    setModelDraft({ ...modelDraft, sqlThreshold: Number(e.target.value) })
                  }
                />
              </div>
            </div>

            {(
              [
                ['industryFit', 'Company-Industry Fit'],
                ['enterpriseSuitability', 'Enterprise Suitability'],
                ['personaRelevance', 'Buyer Persona Relevance'],
                ['businessNeed', 'Potential Business Need'],
                ['engagementLevel', 'Engagement Level'],
                ['buyingIntent', 'Buying Intent'],
                ['dataCompleteness', 'Data Completeness'],
              ] as const
            ).map(([key, label]) => (
              <div key={key} className="flex items-center justify-between gap-3">
                <span className="text-slate-700 font-medium">{label}</span>
                <Input
                  type="number"
                  min={0}
                  max={100}
                  className="w-20 h-8 text-right"
                  value={modelDraft.weights[key]}
                  onChange={(e) =>
                    setModelDraft({
                      ...modelDraft,
                      weights: { ...modelDraft.weights, [key]: Number(e.target.value) },
                    })
                  }
                />
              </div>
            ))}

            <Button
              className="w-full mt-2"
              disabled={busy}
              onClick={() => void handleSaveAndRescoreAll()}
            >
              <Save className="h-3.5 w-3.5" />
              {busy ? 'Re-scoring Leads...' : 'Save Weights & Re-score All Leads'}
            </Button>
          </CardContent>
        </Card>

        {/* Lead Qualification Inspector */}
        <Card className="xl:col-span-7">
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Bot className="h-4 w-4 text-cobalt-600" />
                Lead Qualification Inspector
              </CardTitle>
              <CardDescription>Select a lead to inspect 7-dimension breakdown &amp; recommended sales approach</CardDescription>
            </div>
            {selectedLead && (
              <Button
                variant="outline"
                size="sm"
                disabled={busy}
                onClick={() => void handleRescoreSingle(selectedLead.id)}
              >
                <RefreshCw className="h-3.5 w-3.5" /> Re-evaluate Lead
              </Button>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
            <select
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium"
              value={selectedLead?.id || ''}
              onChange={(e) => setSelectedLeadId(e.target.value)}
            >
              {workspace.leads.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name} — {l.company} ({l.designation}) • Score: {l.fitScore}/100
                </option>
              ))}
            </select>

            {selectedLead && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-navy-900 p-4 text-white">
                  <div>
                    <div className="text-base font-bold">
                      {selectedLead.name} — {selectedLead.company}
                    </div>
                    <div className="text-xs text-slate-300">
                      {selectedLead.designation} • {selectedLead.industry} • {selectedLead.country}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="text-right">
                      <div className="text-[11px] text-slate-400">Fit Score</div>
                      <div className="text-2xl font-extrabold tabular-nums">
                        {selectedLead.fitScore}/100
                      </div>
                    </div>
                    <Badge variant={selectedLead.isMql ? 'emerald' : 'amber'}>
                      {selectedLead.isMql ? 'MQL Eligible' : 'Non-MQL / Nurture'}
                    </Badge>
                  </div>
                </div>

                {/* 7 Factor Bars */}
                <div className="space-y-2">
                  {breakdownRows.map((r) => {
                    const pct = r.max > 0 ? Math.min(100, Math.round((r.val / r.max) * 100)) : 0;
                    return (
                      <div key={r.label} className="text-xs">
                        <div className="flex justify-between mb-1">
                          <span className="font-medium text-slate-700">{r.label}</span>
                          <span className="font-semibold text-navy-900 tabular-nums">
                            {r.val} pts
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-cobalt-600"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="rounded-lg border border-slate-200 p-3.5 bg-slate-50">
                    <div className="font-semibold text-navy-900 mb-1">Qualification Reasoning</div>
                    <p className="text-slate-600 leading-relaxed">
                      {selectedLead.qualificationReasoning}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 p-3.5 bg-slate-50 space-y-2">
                    <div>
                      <div className="font-semibold text-navy-900">Recommended Next Action</div>
                      <p className="text-slate-600">{selectedLead.recommendedNextAction}</p>
                    </div>
                    <div>
                      <div className="font-semibold text-navy-900">Suggested Sales Approach</div>
                      <p className="text-slate-600">{selectedLead.suggestedSalesApproach}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
