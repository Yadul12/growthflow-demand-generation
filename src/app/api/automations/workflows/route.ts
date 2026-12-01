import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { WORKFLOW_DEFINITIONS } from '@/lib/automation/n8n';

export async function GET() {
  const workflowsDir = path.join(process.cwd(), 'n8n', 'workflows');
  const workflows = WORKFLOW_DEFINITIONS.map((def) => {
    const fullPath = path.join(workflowsDir, def.fileName);
    let jsonContent: Record<string, unknown> = {};
    try {
      const raw = fs.readFileSync(fullPath, 'utf-8');
      jsonContent = JSON.parse(raw) as Record<string, unknown>;
    } catch {
      jsonContent = { error: `Unable to read ${def.fileName}` };
    }
    return {
      ...def,
      json: jsonContent,
    };
  });

  return NextResponse.json({
    n8nConfigured: Boolean(process.env.N8N_WEBHOOK_BASE_URL),
    workflows,
  });
}
