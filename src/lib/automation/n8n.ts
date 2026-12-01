import { WorkflowExecution, WorkflowKey } from '@/types/domain';
import crypto from 'crypto';

export interface WorkflowDefinitionMeta {
  key: WorkflowKey;
  fileName: string;
  name: string;
  webhookPath: string;
  trigger: string;
  steps: string[];
  description: string;
}

export const WORKFLOW_DEFINITIONS: WorkflowDefinitionMeta[] = [
  {
    key: 'workflow_a',
    fileName: 'workflow-a-lead-capture.json',
    name: 'Workflow A: New Lead Capture',
    webhookPath: '/webhook/growthflow-lead-capture',
    trigger: 'POST Webhook on Lead Form / External Capture',
    description:
      'Receives new lead webhook, validates required fields, checks duplicate email, creates lead record, computes initial score, and logs activity.',
    steps: [
      'Receive New Lead Webhook',
      'Validate Required Fields',
      'Check Duplicate Email',
      'Create Lead Record',
      'Calculate Initial Lead Score',
      'Log Capture Activity',
    ],
  },
  {
    key: 'workflow_b',
    fileName: 'workflow-b-lead-qualification.json',
    name: 'Workflow B: Lead Qualification',
    webhookPath: '/webhook/growthflow-lead-qualification',
    trigger: 'New Lead Created / Re-score Event',
    description:
      'Enriches lead strictly with supplied company details, applies 7-factor ICP scoring model, classifies MQL vs non-MQL, and records qualification reasoning.',
    steps: [
      'Trigger on New Lead',
      'Enrich Supplied Company Info',
      'Apply 7-Factor ICP Scoring',
      'Classify MQL / Non-MQL',
      'Record Qualification Reasoning',
    ],
  },
  {
    key: 'workflow_c',
    fileName: 'workflow-c-nurture-automation.json',
    name: 'Workflow C: Nurture Automation',
    webhookPath: '/webhook/growthflow-nurture-automation',
    trigger: 'Lead Not Yet Sales-Ready (Opted-In)',
    description:
      'Triggers when a lead is below SQL threshold, verifies opt-in consent, selects approved persona template, schedules follow-up task, and logs activity.',
    steps: [
      'Check Non-SQL & Consent Status',
      'Select Approved Persona Template',
      'Prepare Email Preview / Delivery',
      'Schedule Follow-Up Task',
      'Log Nurture Activity',
    ],
  },
  {
    key: 'workflow_d',
    fileName: 'workflow-d-sales-handoff.json',
    name: 'Workflow D: Sales Handoff',
    webhookPath: '/webhook/growthflow-sales-handoff',
    trigger: 'Lead Reaches SQL Qualification Threshold',
    description:
      'Assigns enterprise account owner, updates CRM stage to Sales Qualified, notifies sales owner via configured integration, and records successful handoff.',
    steps: [
      'Verify SQL Threshold Met',
      'Assign Enterprise Account Owner',
      'Update CRM Stage & Follow-Up',
      'Notify Sales Owner Integration',
      'Record Handoff Audit Log',
    ],
  },
];

/**
 * Triggers a configured n8n webhook if N8N_WEBHOOK_BASE_URL is present.
 * Never claims live execution unless the external endpoint responds with HTTP 2xx.
 * Otherwise executes transparently in Simulation Mode.
 */
export async function triggerWorkflow(
  workflowKey: WorkflowKey,
  payload: Record<string, unknown>
): Promise<WorkflowExecution> {
  const meta = WORKFLOW_DEFINITIONS.find((w) => w.key === workflowKey) || WORKFLOW_DEFINITIONS[0];
  const baseUrl = process.env.N8N_WEBHOOK_BASE_URL?.replace(/\/$/, '');
  const startedAt = Date.now();

  if (baseUrl) {
    const targetUrl = `${baseUrl}${meta.webhookPath}`;
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (process.env.N8N_WEBHOOK_SECRET) {
        headers['x-growthflow-secret'] = process.env.N8N_WEBHOOK_SECRET;
      }

      const res = await fetch(targetUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          workflowKey,
          triggeredAt: new Date().toISOString(),
          ...payload,
        }),
      });

      const text = await res.text();
      let parsedBody: Record<string, unknown> = { raw: text };
      try {
        parsedBody = JSON.parse(text) as Record<string, unknown>;
      } catch {
        // leave raw
      }

      return {
        id: crypto.randomUUID(),
        workflowKey,
        workflowName: meta.name,
        leadId: typeof payload.leadId === 'string' ? payload.leadId : undefined,
        leadEmail: typeof payload.workEmail === 'string' ? payload.workEmail : undefined,
        executionMode: 'live_n8n',
        status: res.ok ? 'confirmed' : 'failed',
        durationMs: Date.now() - startedAt,
        payload,
        response: {
          httpStatus: res.status,
          endpoint: targetUrl,
          body: parsedBody,
        },
        createdAt: new Date().toISOString(),
      };
    } catch (error) {
      return {
        id: crypto.randomUUID(),
        workflowKey,
        workflowName: meta.name,
        leadId: typeof payload.leadId === 'string' ? payload.leadId : undefined,
        leadEmail: typeof payload.workEmail === 'string' ? payload.workEmail : undefined,
        executionMode: 'live_n8n',
        status: 'failed',
        durationMs: Date.now() - startedAt,
        payload,
        response: {
          endpoint: targetUrl,
          error: error instanceof Error ? error.message : 'Network error calling n8n webhook',
        },
        createdAt: new Date().toISOString(),
      };
    }
  }

  // Simulation Mode when N8N_WEBHOOK_BASE_URL is not configured
  return {
    id: crypto.randomUUID(),
    workflowKey,
    workflowName: meta.name,
    leadId: typeof payload.leadId === 'string' ? payload.leadId : undefined,
    leadEmail: typeof payload.workEmail === 'string' ? payload.workEmail : undefined,
    executionMode: 'simulated',
    status: 'simulated_success',
    durationMs: Math.max(45, Date.now() - startedAt + 85),
    payload,
    response: {
      simulated: true,
      note: 'N8N_WEBHOOK_BASE_URL is not configured. Executed locally in transparent Simulation Mode.',
      stepsExecuted: meta.steps,
    },
    createdAt: new Date().toISOString(),
  };
}
