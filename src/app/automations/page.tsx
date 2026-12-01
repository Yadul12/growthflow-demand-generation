'use client';

import React, { useEffect, useState } from 'react';
import { Code2, Download, Play, Workflow, X } from 'lucide-react';
import { useGrowthFlow } from '@/context/GrowthFlowContext';
import { WorkflowKey } from '@/types/domain';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/input';

interface WorkflowWithJson {
  key: WorkflowKey;
  fileName: string;
  name: string;
  webhookPath: string;
  trigger: string;
  steps: string[];
  description: string;
  json: Record<string, unknown>;
}

export default function AutomationsPage() {
  const { workspace, triggerN8nWorkflow } = useGrowthFlow();
  const [workflows, setWorkflows] = useState<WorkflowWithJson[]>([]);
  const [selectedLeadId, setSelectedLeadId] = useState<string>(workspace.leads[0]?.id || '');
  const [jsonModal, setJsonModal] = useState<WorkflowWithJson | null>(null);
  const [runningKey, setRunningKey] = useState<WorkflowKey | null>(null);

  useEffect(() => {
    void fetch('/api/automations/workflows')
      .then((r) => r.json())
      .then((d: { workflows?: WorkflowWithJson[] }) => {
        if (d.workflows) setWorkflows(d.workflows);
      });
  }, []);

  const handleRun = async (key: WorkflowKey) => {
    setRunningKey(key);
    await triggerN8nWorkflow(key, selectedLeadId);
    setRunningKey(null);
  };

  const handleDownloadJson = (wf: WorkflowWithJson) => {
    const blob = new Blob([JSON.stringify(wf.json, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = wf.fileName;
    a.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Badge variant="navy" className="mb-1">
            Module 7 • n8n Automation Engine
          </Badge>
          <h1 className="text-2xl font-bold text-navy-900 tracking-tight">
            n8n Webhook Automations &amp; Execution Dashboard
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Importable n8n workflow JSON blueprints (Workflows A–D) with live webhook dispatch when configured, or transparent Simulation Mode when <code>N8N_WEBHOOK_BASE_URL</code> is unset.
          </p>
        </div>
        <Badge variant={workspace.systemStatus.n8nConfigured ? 'emerald' : 'amber'}>
          {workspace.systemStatus.n8nConfigured
            ? 'Live n8n Endpoint Configured'
            : 'Simulation Mode Active (No n8n URL)'}
        </Badge>
      </div>

      {/* Test Subject Lead Selector */}
      <Card>
        <CardContent className="p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-semibold text-navy-900">
            Select Lead Payload for Test Execution:
          </div>
          <Select
            className="max-w-md"
            value={selectedLeadId}
            onChange={(e) => setSelectedLeadId(e.target.value)}
          >
            {workspace.leads.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name} ({l.company}) — Score {l.fitScore} • {l.consentStatus}
              </option>
            ))}
          </Select>
        </CardContent>
      </Card>

      {/* 4 Workflow Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {workflows.map((wf) => (
          <Card key={wf.key} className="flex flex-col justify-between">
            <CardHeader>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Workflow className="h-4 w-4 text-cobalt-600" />
                    {wf.name}
                  </CardTitle>
                  <CardDescription className="mt-1">{wf.description}</CardDescription>
                </div>
                <Badge variant="cobalt" className="shrink-0">
                  {wf.fileName}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-[11px]">
                <div className="font-semibold text-slate-700 mb-1.5">
                  Webhook Path: <code className="text-cobalt-700">{wf.webhookPath}</code>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {wf.steps.map((step, idx) => (
                    <span
                      key={step}
                      className="rounded-md bg-white border border-slate-200 px-2 py-1 text-slate-700"
                    >
                      {idx + 1}. {step}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  disabled={runningKey === wf.key}
                  onClick={() => void handleRun(wf.key)}
                >
                  <Play className="h-3.5 w-3.5" />
                  {runningKey === wf.key
                    ? 'Executing...'
                    : workspace.systemStatus.n8nConfigured
                      ? 'Trigger Live n8n'
                      : 'Simulate Run'}
                </Button>
                <Button variant="outline" size="sm" onClick={() => setJsonModal(wf)}>
                  <Code2 className="h-3.5 w-3.5" /> Inspect JSON
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleDownloadJson(wf)}>
                  <Download className="h-3.5 w-3.5" /> Export .json
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Execution Dashboard Table */}
      <Card>
        <CardHeader>
          <CardTitle>Workflow Execution Dashboard ({workspace.workflowExecutions.length})</CardTitle>
          <CardDescription>
            Distinguishes clearly between confirmed live n8n executions and local simulated runs.
          </CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="py-2 pr-3 font-semibold">Workflow</th>
                <th className="py-2 px-3 font-semibold">Lead Email</th>
                <th className="py-2 px-3 font-semibold">Mode</th>
                <th className="py-2 px-3 font-semibold">Status</th>
                <th className="py-2 px-3 font-semibold text-right">Duration</th>
                <th className="py-2 pl-3 font-semibold">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {workspace.workflowExecutions.slice(0, 20).map((ex) => (
                <tr key={ex.id} className="hover:bg-slate-50">
                  <td className="py-2.5 pr-3 font-semibold text-navy-900">{ex.workflowName}</td>
                  <td className="py-2.5 px-3 font-mono text-[11px] text-slate-600">
                    {ex.leadEmail || '—'}
                  </td>
                  <td className="py-2.5 px-3">
                    <Badge variant={ex.executionMode === 'live_n8n' ? 'emerald' : 'amber'}>
                      {ex.executionMode === 'live_n8n' ? 'Live n8n' : 'Simulated'}
                    </Badge>
                  </td>
                  <td className="py-2.5 px-3">
                    <Badge
                      variant={
                        ex.status === 'confirmed'
                          ? 'emerald'
                          : ex.status === 'failed'
                            ? 'rose'
                            : 'cobalt'
                      }
                    >
                      {ex.status}
                    </Badge>
                  </td>
                  <td className="py-2.5 px-3 text-right tabular-nums">{ex.durationMs}ms</td>
                  <td className="py-2.5 pl-3 text-slate-500">
                    {ex.createdAt.slice(0, 19).replace('T', ' ')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* JSON Viewer Modal */}
      {jsonModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4">
          <div className="w-full max-w-3xl rounded-xl bg-white shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
              <div className="font-bold text-sm text-navy-900">
                {jsonModal.fileName} — Importable n8n Workflow JSON
              </div>
              <button type="button" onClick={() => setJsonModal(null)}>
                <X className="h-4 w-4 text-slate-500" />
              </button>
            </div>
            <pre className="max-h-[70vh] overflow-auto bg-navy-950 p-5 text-[11px] text-emerald-300 font-mono">
              {JSON.stringify(jsonModal.json, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
