'use client';

import React, { useMemo, useState } from 'react';
import { Eye, Mail, Send, ShieldCheck } from 'lucide-react';
import { useGrowthFlow } from '@/context/GrowthFlowContext';
import { renderEmailTemplate } from '@/lib/email/provider';
import { EmailLog } from '@/types/domain';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input, Select, Textarea } from '@/components/ui/input';

export default function EmailIntegrationPage() {
  const { workspace, appendEmailLog } = useGrowthFlow();
  const [selectedTemplateId, setSelectedTemplateId] = useState(
    workspace.emailTemplates[0]?.id || ''
  );
  const [selectedLeadId, setSelectedLeadId] = useState(workspace.leads[0]?.id || '');

  const template =
    workspace.emailTemplates.find((t) => t.id === selectedTemplateId) ||
    workspace.emailTemplates[0];
  const lead =
    workspace.leads.find((l) => l.id === selectedLeadId) || workspace.leads[0];

  const rendered = useMemo(() => {
    if (!template || !lead) return { subject: '', body: '' };
    return renderEmailTemplate(template, lead);
  }, [template, lead]);

  const [subjectOverride, setSubjectOverride] = useState('');
  const [bodyOverride, setBodyOverride] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleDispatch = async (deliveryMode: 'preview' | 'test' | 'live_resend') => {
    if (!template || !lead) return;
    setFeedback(null);
    const res = await fetch('/api/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        templateId: template.id,
        leadId: lead.id,
        deliveryMode,
        overrideSubject: subjectOverride || undefined,
        overrideBody: bodyOverride || undefined,
      }),
    });

    const data = (await res.json()) as { log?: EmailLog; error?: string };
    if (data.log) {
      appendEmailLog(data.log);
      setFeedback(
        data.log.status === 'blocked_no_consent'
          ? data.log.errorMessage || 'Blocked: opt-in required.'
          : `Email logged with status "${data.log.status}" (${data.log.deliveryMode}).`
      );
    } else {
      setFeedback(data.error || 'Email action failed');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Badge variant="navy" className="mb-1">
            Module 11 • Email Integration (Resend Abstraction)
          </Badge>
          <h1 className="text-2xl font-bold text-navy-900 tracking-tight">
            Opt-In Email Preview, Templates &amp; Controlled Dispatch
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Single-recipient template preview, test logging, and Resend live sending with mandatory opt-in verification. Automatic bulk sending is disabled by design.
          </p>
        </div>
        <Badge variant={workspace.systemStatus.resendConfigured ? 'emerald' : 'amber'}>
          {workspace.systemStatus.resendConfigured
            ? 'Resend API Key Configured'
            : 'Preview & Test Mode (No Resend Key)'}
        </Badge>
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-emerald-950">
        <ShieldCheck className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
        <div>
          <strong>Compliance Guardrail:</strong> No bulk emails are ever sent automatically. Any test or live send to a lead whose consent status is <code>pending</code> or <code>opted_out</code> is rejected with HTTP 403 and logged as <code>blocked_no_consent</code>.
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Controls & Templates */}
        <Card className="xl:col-span-5">
          <CardHeader>
            <CardTitle>Template &amp; Recipient Selection</CardTitle>
            <CardDescription>Select an approved template and one target lead</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3.5 text-xs">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Approved Template</label>
              <Select
                value={selectedTemplateId}
                onChange={(e) => {
                  setSelectedTemplateId(e.target.value);
                  setSubjectOverride('');
                  setBodyOverride('');
                }}
              >
                {workspace.emailTemplates.map((t) => (
                  <option key={t.id} value={t.id}>
                    [{t.category}] {t.name} ({t.persona})
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Recipient Lead</label>
              <Select
                value={selectedLeadId}
                onChange={(e) => setSelectedLeadId(e.target.value)}
              >
                {workspace.leads.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name} — {l.workEmail} [{l.consentStatus}]
                  </option>
                ))}
              </Select>
            </div>
            {lead && (
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 flex items-center justify-between">
                <span>Recipient Consent Status:</span>
                <Badge
                  variant={
                    lead.consentStatus === 'opted_in'
                      ? 'emerald'
                      : lead.consentStatus === 'pending'
                        ? 'amber'
                        : 'rose'
                  }
                >
                  {lead.consentStatus}
                </Badge>
              </div>
            )}

            <div className="flex flex-wrap gap-2 pt-2">
              <Button variant="outline" size="sm" onClick={() => void handleDispatch('preview')}>
                <Eye className="h-3.5 w-3.5" /> Log Preview
              </Button>
              <Button variant="navy" size="sm" onClick={() => void handleDispatch('test')}>
                <Mail className="h-3.5 w-3.5" /> Send Test Log
              </Button>
              {workspace.systemStatus.resendConfigured && (
                <Button size="sm" onClick={() => void handleDispatch('live_resend')}>
                  <Send className="h-3.5 w-3.5" /> Send via Resend
                </Button>
              )}
            </div>

            {feedback && (
              <div className="rounded-lg border border-slate-200 bg-slate-100 p-3 text-slate-800 font-medium">
                {feedback}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Live Merged Email Preview */}
        <Card className="xl:col-span-7">
          <CardHeader>
            <CardTitle>Merged Email Preview</CardTitle>
            <CardDescription>
              Edit subject or body below to customize before logging or sending
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">To</label>
              <Input readOnly value={lead?.workEmail || ''} className="bg-slate-50 font-mono" />
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Subject</label>
              <Input
                value={subjectOverride || rendered.subject}
                onChange={(e) => setSubjectOverride(e.target.value)}
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Body</label>
              <Textarea
                className="min-h-[210px] font-sans"
                value={bodyOverride || rendered.body}
                onChange={(e) => setBodyOverride(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Delivery Status Log */}
      <Card>
        <CardHeader>
          <CardTitle>Email Delivery &amp; Consent Audit Log ({workspace.emailLogs.length})</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="py-2 pr-3 font-semibold">Recipient</th>
                <th className="py-2 px-3 font-semibold">Subject</th>
                <th className="py-2 px-3 font-semibold">Mode</th>
                <th className="py-2 px-3 font-semibold">Status</th>
                <th className="py-2 pl-3 font-semibold">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {workspace.emailLogs.slice(0, 20).map((log) => (
                <tr key={log.id}>
                  <td className="py-2.5 pr-3 font-mono text-[11px]">{log.recipientEmail}</td>
                  <td className="py-2.5 px-3 text-navy-900 font-medium">{log.subject}</td>
                  <td className="py-2.5 px-3">
                    <Badge variant="cobalt">{log.deliveryMode}</Badge>
                  </td>
                  <td className="py-2.5 px-3">
                    <Badge
                      variant={
                        log.status === 'sent_confirmed'
                          ? 'emerald'
                          : log.status === 'blocked_no_consent' || log.status === 'failed'
                            ? 'rose'
                            : 'amber'
                      }
                    >
                      {log.status}
                    </Badge>
                  </td>
                  <td className="py-2.5 pl-3 text-slate-500">
                    {log.createdAt.slice(0, 19).replace('T', ' ')}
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
