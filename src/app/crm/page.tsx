'use client';

import React, { useState } from 'react';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  GitBranch,
  Kanban,
  List,
  MessageSquarePlus,
  Send,
  UserCheck,
  X,
} from 'lucide-react';
import { useGrowthFlow } from '@/context/GrowthFlowContext';
import { CRM_STAGES, CrmStage, Lead } from '@/types/domain';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input, Select, Textarea } from '@/components/ui/input';
import { formatCurrency } from '@/lib/utils';

const OWNERS = [
  'Unassigned',
  'Vikram Rao (Enterprise AE)',
  'Ananya Sen (Enterprise AE)',
  'Siddharth Bose (Solutions Architect)',
  'Marketing SDR Queue',
  'Marketing Nurture',
];

export default function CrmPipelinePage() {
  const { workspace, updateLead } = useGrowthFlow();
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [noteText, setNoteText] = useState('');
  const [handoffMessage, setHandoffMessage] = useState<string | null>(null);

  const selectedLead: Lead | undefined = workspace.leads.find((l) => l.id === selectedLeadId);

  const handleAddNote = async () => {
    if (!selectedLead || !noteText.trim()) return;
    await updateLead(selectedLead.id, { appendNote: noteText.trim(), actor: 'CRM Workspace User' });
    setNoteText('');
  };

  const handleAutomatedHandoff = async (lead: Lead) => {
    setHandoffMessage(null);
    const res = await updateLead(lead.id, {
      triggerHandoff: true,
      actor: 'Automated Sales Handoff',
    });
    if (res.ok) {
      setHandoffMessage(
        `Sales Handoff executed for ${lead.name} (${lead.company}). CRM stage updated and Workflow D logged.`
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Badge variant="navy" className="mb-1">
            Module 6 • CRM &amp; Sales Handoff
          </Badge>
          <h1 className="text-2xl font-bold text-navy-900 tracking-tight">
            Enterprise Pipeline &amp; Automated Sales Handoff
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Manage lead progression from New Lead through Won/Lost with ownership, follow-up dates, activity logs, qualification history, and one-click Sales Handoff.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant={viewMode === 'kanban' ? 'navy' : 'outline'}
            size="sm"
            onClick={() => setViewMode('kanban')}
          >
            <Kanban className="h-3.5 w-3.5" /> Kanban Board
          </Button>
          <Button
            variant={viewMode === 'list' ? 'navy' : 'outline'}
            size="sm"
            onClick={() => setViewMode('list')}
          >
            <List className="h-3.5 w-3.5" /> Table View
          </Button>
        </div>
      </div>

      {handoffMessage && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-900">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            {handoffMessage}
          </span>
          <button type="button" onClick={() => setHandoffMessage(null)}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {viewMode === 'kanban' ? (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {CRM_STAGES.map((stage) => {
            const stageLeads = workspace.leads.filter((l) => l.crmStage === stage);
            const stageValue = stageLeads.reduce((s, l) => s + (l.dealValue || 0), 0);
            return (
              <div
                key={stage}
                className="w-72 shrink-0 rounded-xl border border-slate-200 bg-slate-100/70 flex flex-col max-h-[72vh]"
              >
                <div className="border-b border-slate-200 bg-white rounded-t-xl px-3.5 py-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-navy-900">{stage}</span>
                    <Badge variant="cobalt">{stageLeads.length}</Badge>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                    {formatCurrency(stageValue)}
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto p-2.5 space-y-2.5">
                  {stageLeads.map((lead) => (
                    <div
                      key={lead.id}
                      onClick={() => setSelectedLeadId(lead.id)}
                      className="cursor-pointer rounded-lg border border-slate-200 bg-white p-3 shadow-sm hover:border-cobalt-500 transition-colors space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-navy-900 truncate">{lead.name}</div>
                          <div className="text-[11px] text-slate-500 truncate">{lead.company}</div>
                        </div>
                        <Badge variant={lead.isMql ? 'emerald' : 'amber'} className="shrink-0">
                          {lead.fitScore}
                        </Badge>
                      </div>
                      <div className="text-[11px] text-slate-600 truncate">
                        {lead.designation}
                      </div>
                      <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-100">
                        <span className="font-semibold text-navy-900 tabular-nums">
                          {formatCurrency(lead.dealValue)}
                        </span>
                        <span className="text-slate-400 truncate max-w-[120px]">{lead.owner}</span>
                      </div>
                    </div>
                  ))}
                  {stageLeads.length === 0 && (
                    <div className="py-6 text-center text-[11px] text-slate-400">
                      No leads in {stage}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Pipeline List View</CardTitle>
            <CardDescription>Click any row to open full activity history &amp; handoff controls</CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-left text-slate-500">
                  <th className="py-2 pr-3 font-semibold">Lead &amp; Company</th>
                  <th className="py-2 px-3 font-semibold">Score</th>
                  <th className="py-2 px-3 font-semibold">Stage</th>
                  <th className="py-2 px-3 font-semibold">Owner</th>
                  <th className="py-2 px-3 font-semibold text-right">Deal Value</th>
                  <th className="py-2 px-3 font-semibold">Follow-Up</th>
                  <th className="py-2 pl-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {workspace.leads.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50">
                    <td className="py-2.5 pr-3">
                      <button
                        type="button"
                        className="text-left font-semibold text-navy-900 hover:underline"
                        onClick={() => setSelectedLeadId(l.id)}
                      >
                        {l.name} — {l.company}
                      </button>
                      <div className="text-[11px] text-slate-500">{l.designation}</div>
                    </td>
                    <td className="py-2.5 px-3">
                      <Badge variant={l.isMql ? 'emerald' : 'amber'}>{l.fitScore}</Badge>
                    </td>
                    <td className="py-2.5 px-3">
                      <Select
                        className="h-7 text-[11px] w-40"
                        value={l.crmStage}
                        onChange={(e) =>
                          void updateLead(l.id, { crmStage: e.target.value as CrmStage })
                        }
                      >
                        {CRM_STAGES.map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </Select>
                    </td>
                    <td className="py-2.5 px-3">
                      <Select
                        className="h-7 text-[11px] w-44"
                        value={l.owner}
                        onChange={(e) => void updateLead(l.id, { owner: e.target.value })}
                      >
                        {OWNERS.map((o) => (
                          <option key={o} value={o}>{o}</option>
                        ))}
                      </Select>
                    </td>
                    <td className="py-2.5 px-3 text-right font-semibold tabular-nums">
                      {formatCurrency(l.dealValue)}
                    </td>
                    <td className="py-2.5 px-3 text-[11px] text-slate-600">
                      {l.followUpDate || '—'}
                    </td>
                    <td className="py-2.5 pl-3 text-right">
                      <Button variant="outline" size="sm" onClick={() => setSelectedLeadId(l.id)}>
                        Inspect <ArrowRight className="h-3 w-3" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {/* Lead Detail Drawer Modal */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/60">
          <div className="w-full max-w-xl bg-white h-full overflow-y-auto p-6 shadow-2xl space-y-5">
            <div className="flex items-start justify-between border-b border-slate-200 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <Badge variant="navy">{selectedLead.crmStage}</Badge>
                  <Badge variant={selectedLead.isMql ? 'emerald' : 'amber'}>
                    Fit {selectedLead.fitScore}/100
                  </Badge>
                </div>
                <h2 className="mt-2 text-lg font-bold text-navy-900">
                  {selectedLead.name} — {selectedLead.company}
                </h2>
                <p className="text-xs text-slate-500">
                  {selectedLead.designation} • {selectedLead.workEmail} • {selectedLead.industry}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLeadId(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Automated Sales Handoff Button */}
            <div className="rounded-xl border border-cobalt-500/30 bg-blue-50/70 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs">
                <div className="font-bold text-navy-900 flex items-center gap-1.5">
                  <UserCheck className="h-4 w-4 text-cobalt-600" />
                  Automated Sales Handoff (Workflow D)
                </div>
                <p className="text-slate-600 mt-0.5">
                  Assigns enterprise AE, promotes to Sales Qualified, and logs handoff workflow.
                </p>
              </div>
              <Button size="sm" onClick={() => void handleAutomatedHandoff(selectedLead)}>
                <Send className="h-3.5 w-3.5" /> Execute Handoff
              </Button>
            </div>

            {/* Editable CRM Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  <GitBranch className="inline h-3 w-3 mr-1" />
                  Pipeline Stage
                </label>
                <Select
                  value={selectedLead.crmStage}
                  onChange={(e) =>
                    void updateLead(selectedLead.id, { crmStage: e.target.value as CrmStage })
                  }
                >
                  {CRM_STAGES.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Account Owner</label>
                <Select
                  value={selectedLead.owner}
                  onChange={(e) => void updateLead(selectedLead.id, { owner: e.target.value })}
                >
                  {OWNERS.map((o) => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Deal Value (USD)</label>
                <Input
                  type="number"
                  value={selectedLead.dealValue}
                  onChange={(e) =>
                    void updateLead(selectedLead.id, { dealValue: Number(e.target.value) })
                  }
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  <Calendar className="inline h-3 w-3 mr-1" />
                  Follow-Up Date
                </label>
                <Input
                  type="date"
                  value={selectedLead.followUpDate}
                  onChange={(e) =>
                    void updateLead(selectedLead.id, { followUpDate: e.target.value })
                  }
                />
              </div>
            </div>

            {/* Qualification History Summary */}
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs space-y-1.5">
              <div className="font-semibold text-navy-900">Qualification Reasoning</div>
              <p className="text-slate-600">{selectedLead.qualificationReasoning}</p>
              <div className="font-semibold text-navy-900 pt-1">Suggested Sales Approach</div>
              <p className="text-slate-600">{selectedLead.suggestedSalesApproach}</p>
            </div>

            {/* Notes Composer */}
            <div className="space-y-2 text-xs">
              <label className="font-semibold text-slate-700 block">Notes &amp; Call Summary</label>
              {selectedLead.notes && (
                <div className="rounded-lg border border-slate-200 bg-white p-3 whitespace-pre-wrap text-slate-700">
                  {selectedLead.notes}
                </div>
              )}
              <div className="flex gap-2">
                <Textarea
                  className="min-h-[60px]"
                  placeholder="Add discovery note or next step..."
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                />
              </div>
              <Button variant="outline" size="sm" onClick={() => void handleAddNote()}>
                <MessageSquarePlus className="h-3.5 w-3.5" /> Append Note to Timeline
              </Button>
            </div>

            {/* Activity Timeline */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-navy-900">
                Activity &amp; Qualification History ({selectedLead.activities.length})
              </div>
              <div className="space-y-2">
                {selectedLead.activities.map((act) => (
                  <div key={act.id} className="rounded-lg border border-slate-100 bg-slate-50 p-3 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-navy-900">{act.title}</span>
                      <span className="text-[10px] text-slate-400">
                        {act.createdAt.slice(0, 16).replace('T', ' ')}
                      </span>
                    </div>
                    <p className="text-slate-600 mt-1">{act.details}</p>
                    <div className="text-[10px] text-slate-400 mt-1">Actor: {act.actor}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
