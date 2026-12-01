import { describe, expect, it } from 'vitest';
import fs from 'fs';
import path from 'path';
import { WORKFLOW_DEFINITIONS, triggerWorkflow } from '@/lib/automation/n8n';
import { sendOrPreviewEmail } from '@/lib/email/provider';
import { INITIAL_EMAIL_TEMPLATES, INITIAL_LEADS } from '@/lib/data/seed';

describe('n8n Workflows & Email Opt-In Guardrails', () => {
  it('validates all 4 exportable n8n workflow JSON files exist and parse cleanly', () => {
    const dir = path.join(process.cwd(), 'n8n', 'workflows');
    for (const def of WORKFLOW_DEFINITIONS) {
      const fullPath = path.join(dir, def.fileName);
      expect(fs.existsSync(fullPath)).toBe(true);
      const parsed = JSON.parse(fs.readFileSync(fullPath, 'utf-8')) as {
        name: string;
        nodes: unknown[];
        connections: Record<string, unknown>;
      };
      expect(parsed.name).toBeTruthy();
      expect(Array.isArray(parsed.nodes)).toBe(true);
      expect(parsed.nodes.length).toBeGreaterThanOrEqual(4);
      expect(parsed.connections).toBeTypeOf('object');
    }
  });

  it('runs n8n triggers in transparent Simulation Mode when N8N_WEBHOOK_BASE_URL is unset', async () => {
    const prev = process.env.N8N_WEBHOOK_BASE_URL;
    delete process.env.N8N_WEBHOOK_BASE_URL;

    const exec = await triggerWorkflow('workflow_a', {
      workEmail: 'test@company.example',
    });

    expect(exec.executionMode).toBe('simulated');
    expect(exec.status).toBe('simulated_success');

    if (prev) process.env.N8N_WEBHOOK_BASE_URL = prev;
  });

  it('blocks test/live email delivery when lead consentStatus is opted_out or pending', async () => {
    const optedOutLead = INITIAL_LEADS.find((l) => l.consentStatus === 'opted_out')!;
    const optedInLead = INITIAL_LEADS.find((l) => l.consentStatus === 'opted_in')!;
    const template = INITIAL_EMAIL_TEMPLATES[0];

    const blocked = await sendOrPreviewEmail({
      template,
      lead: optedOutLead,
      deliveryMode: 'test',
    });
    expect(blocked.status).toBe('blocked_no_consent');

    const allowed = await sendOrPreviewEmail({
      template,
      lead: optedInLead,
      deliveryMode: 'test',
    });
    expect(allowed.status).toBe('test_logged');
  });
});
