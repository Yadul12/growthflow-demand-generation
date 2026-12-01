import { NextRequest, NextResponse } from 'next/server';
import { triggerWorkflow } from '@/lib/automation/n8n';
import { getWorkspaceSnapshot, saveWorkflowExecution } from '@/lib/data/repository';
import { WorkflowKey } from '@/types/domain';

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      workflowKey: WorkflowKey;
      leadId?: string;
      payload?: Record<string, unknown>;
    };

    if (!['workflow_a', 'workflow_b', 'workflow_c', 'workflow_d'].includes(body.workflowKey)) {
      return NextResponse.json({ error: 'Invalid workflowKey' }, { status: 400 });
    }

    const snapshot = await getWorkspaceSnapshot();
    const lead = body.leadId ? snapshot.leads.find((l) => l.id === body.leadId) : undefined;

    const payload: Record<string, unknown> = {
      ...(body.payload || {}),
      ...(lead
        ? {
            leadId: lead.id,
            workEmail: lead.workEmail,
            company: lead.company,
            designation: lead.designation,
            consentStatus: lead.consentStatus,
            fitScore: lead.fitScore,
            crmStage: lead.crmStage,
          }
        : {}),
    };

    const execution = await triggerWorkflow(body.workflowKey, payload);
    await saveWorkflowExecution(execution);

    return NextResponse.json({ execution });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to trigger workflow' },
      { status: 400 }
    );
  }
}
