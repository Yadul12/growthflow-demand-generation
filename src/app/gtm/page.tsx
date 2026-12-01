'use client';

import React, { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Briefcase, CheckCircle2, Info, Layers, Target, Users } from 'lucide-react';
import { GTM_PLAYBOOK } from '@/lib/data/gtm-playbook';
import { BuyerPersona } from '@/types/domain';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function GtmWorkspacePage() {
  const [selectedPersona, setSelectedPersona] = useState<BuyerPersona>('Chief Sales Officer');

  const activePersona =
    GTM_PLAYBOOK.personas.find((p) => p.persona === selectedPersona) || GTM_PLAYBOOK.personas[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="navy">Module 2 • Product Launch Workspace</Badge>
            <Badge variant="cobalt">GTM Blueprint: AI Sales Agent for FMCG/CPG</Badge>
          </div>
          <h1 className="text-2xl font-bold text-navy-900 tracking-tight">
            B2B Go-To-Market Strategy &amp; Buyer Persona Messaging
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Structured launch workspace for an AI Sales Agent built for FMCG/CPG commercial organizations. Hypotheses and illustrative projections are explicitly labeled.
          </p>
        </div>
      </div>

      {/* Claim Governance Banner */}
      <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50/70 p-4 text-xs text-slate-700">
        <Info className="h-4 w-4 text-cobalt-600 shrink-0 mt-0.5" />
        <div>
          <strong className="text-navy-900">Claim &amp; Evidence Governance:</strong> Core product capabilities reflect publicly discussed FMCG AI Sales Agent workflows (guided beat selling, conversational retail ordering, ERP/DMS integration). Targets and ROI metrics are marked as <strong>Hypothesis</strong> or <strong>Illustrative</strong>—never presented as achieved results.
        </div>
      </div>

      {/* Positioning & ICP */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-cobalt-600" />
              Product Positioning &amp; Value Proposition Pillars
            </CardTitle>
            <CardDescription>{GTM_PLAYBOOK.category}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-xl bg-navy-900 p-4 text-sm text-slate-100 leading-relaxed">
              {GTM_PLAYBOOK.positioningStatement}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {GTM_PLAYBOOK.valuePropositionPillars.map((pillar) => (
                <div key={pillar.title} className="rounded-lg border border-slate-200 p-3.5">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <h4 className="text-sm font-semibold text-navy-900">{pillar.title}</h4>
                    <Badge
                      variant={
                        pillar.claimType.type === 'Public Basis'
                          ? 'emerald'
                          : pillar.claimType.type === 'Hypothesis'
                            ? 'amber'
                            : 'cobalt'
                      }
                    >
                      {pillar.claimType.type}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{pillar.description}</p>
                  <p className="mt-2 text-[11px] text-slate-400 italic">{pillar.claimType.note}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-4 w-4 text-emerald-600" />
              Ideal Customer Profile (ICP)
            </CardTitle>
            <CardDescription>Qualification anchor for enterprise scoring</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div>
              <div className="font-semibold text-navy-900 mb-1">Target Industries</div>
              <div className="flex flex-wrap gap-1.5">
                {GTM_PLAYBOOK.icp.industries.map((ind) => (
                  <Badge key={ind} variant="cobalt">
                    {ind}
                  </Badge>
                ))}
              </div>
            </div>
            <div>
              <div className="font-semibold text-navy-900 mb-1">Enterprise Scale</div>
              <p className="text-slate-600">{GTM_PLAYBOOK.icp.companyScale}</p>
            </div>
            <div>
              <div className="font-semibold text-navy-900 mb-1">Priority Geographies</div>
              <p className="text-slate-600">{GTM_PLAYBOOK.icp.geographies.join(' • ')}</p>
            </div>
            <div>
              <div className="font-semibold text-navy-900 mb-1">Tech Environment</div>
              <ul className="list-disc pl-4 text-slate-600 space-y-0.5">
                {GTM_PLAYBOOK.icp.techEnvironment.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
            <div>
              <div className="font-semibold text-rose-700 mb-1">Explicit Disqualifiers</div>
              <ul className="list-disc pl-4 text-slate-600 space-y-0.5">
                {GTM_PLAYBOOK.icp.disqualifiers.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 5 Buyer Personas Interactive Messaging Matrix */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-4 w-4 text-cobalt-600" />
            Buyer Personas &amp; Role-Specific Messaging Matrix
          </CardTitle>
          <CardDescription>
            Select any of the 5 enterprise FMCG buyer personas to inspect tailored value propositions, KPIs, and objection handlers.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {GTM_PLAYBOOK.personas.map((p) => (
              <button
                key={p.persona}
                type="button"
                onClick={() => setSelectedPersona(p.persona)}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-all border ${
                  selectedPersona === p.persona
                    ? 'bg-navy-900 text-white border-navy-900 shadow-sm'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {p.persona}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-5">
            <div className="space-y-3">
              <div>
                <Badge variant="navy">{activePersona.persona}</Badge>
                <div className="mt-2 text-xs font-semibold text-slate-500 uppercase">Role Focus</div>
                <p className="text-sm text-navy-900 font-medium mt-0.5">{activePersona.roleFocus}</p>
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500 uppercase mb-1">Primary KPIs</div>
                <div className="flex flex-wrap gap-1.5">
                  {activePersona.keyKPIs.map((k) => (
                    <Badge key={k} variant="emerald">
                      {k}
                    </Badge>
                  ))}
                </div>
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500 uppercase mb-1">
                  Recommended Channel
                </div>
                <p className="text-xs text-slate-700">{activePersona.recommendedChannel}</p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <div className="text-xs font-semibold text-slate-500 uppercase">
                  Persona Value Proposition
                </div>
                <p className="text-sm text-slate-800 mt-1">{activePersona.valueProposition}</p>
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500 uppercase">
                  Core Pain Points
                </div>
                <ul className="mt-1 space-y-1.5 text-xs text-slate-700">
                  {activePersona.corePainPoints.map((pt) => (
                    <li key={pt} className="flex items-start gap-1.5">
                      <span className="mt-1 h-1.5 w-1.5 rounded-full bg-amber-500 shrink-0" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="space-y-3 rounded-lg bg-white border border-slate-200 p-4">
              <div>
                <div className="text-xs font-semibold text-cobalt-700 uppercase">
                  Primary Hero / Outbound Message
                </div>
                <p className="mt-1 text-sm font-semibold text-navy-900 leading-snug">
                  &ldquo;{activePersona.primaryMessage}&rdquo;
                </p>
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500 uppercase">Proof Angle</div>
                <p className="text-xs text-slate-700 mt-0.5">{activePersona.proofAngle}</p>
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500 uppercase">
                  Objection Handler
                </div>
                <p className="text-xs text-slate-700 mt-0.5">{activePersona.objectionHandler}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Customer Pain Points & Campaign Objectives */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>FMCG/CPG Customer Pain Points</CardTitle>
            <CardDescription>Operational friction addressed by the AI Sales Agent</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {GTM_PLAYBOOK.painPoints.map((item) => (
              <div key={item.challenge} className="rounded-lg border border-slate-200 p-3.5 text-xs">
                <div className="font-semibold text-navy-900">{item.challenge}</div>
                <div className="mt-1 text-rose-700">Impact: {item.impact}</div>
                <div className="mt-1 text-emerald-700">Agent Role: {item.howAgentHelps}</div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Campaign Objectives &amp; Budget Allocation</CardTitle>
            <CardDescription>Illustrative 12-week GTM KPIs and channel budget mix</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              {GTM_PLAYBOOK.campaignObjectives.map((obj) => (
                <div
                  key={obj.objective}
                  className="flex items-start justify-between gap-3 rounded-lg border border-slate-100 bg-slate-50 p-3 text-xs"
                >
                  <div>
                    <div className="font-semibold text-navy-900">{obj.objective}</div>
                    <div className="text-slate-600 mt-0.5">{obj.targetMetric}</div>
                  </div>
                  <Badge variant={obj.isHypothesis ? 'amber' : 'emerald'} className="shrink-0">
                    {obj.isHypothesis ? 'Hypothesis' : 'Operational SLA'}
                  </Badge>
                </div>
              ))}
            </div>

            <div className="h-52 pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={GTM_PLAYBOOK.channelStrategy}
                  layout="vertical"
                  margin={{ top: 0, right: 20, left: 20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis type="number" unit="%" tick={{ fontSize: 11 }} />
                  <YAxis type="category" dataKey="channel" tick={{ fontSize: 11 }} width={70} />
                  <Tooltip />
                  <Bar dataKey="budgetSharePct" name="Budget Share %" fill="#2563EB" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Launch Timeline */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-cobalt-600" />
            12-Week Product Launch Timeline
          </CardTitle>
          <CardDescription>Phased demand generation rollout from foundation to revenue attribution</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {GTM_PLAYBOOK.launchTimeline.map((phase) => (
              <div key={phase.phase} className="rounded-xl border border-slate-200 p-4 bg-white">
                <Badge variant="cobalt">{phase.weeks}</Badge>
                <h4 className="mt-2 text-sm font-bold text-navy-900">{phase.phase}</h4>
                <p className="mt-1 text-xs text-slate-600">{phase.focus}</p>
                <ul className="mt-3 space-y-1.5 text-xs text-slate-700">
                  {phase.deliverables.map((d) => (
                    <li key={d} className="flex items-start gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
