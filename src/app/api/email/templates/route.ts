import { NextResponse } from 'next/server';
import { getWorkspaceSnapshot } from '@/lib/data/repository';

export async function GET() {
  const snapshot = await getWorkspaceSnapshot();
  return NextResponse.json({
    templates: snapshot.emailTemplates,
    logs: snapshot.emailLogs,
    resendConfigured: snapshot.systemStatus.resendConfigured,
  });
}
