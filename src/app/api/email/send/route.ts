import { NextRequest, NextResponse } from 'next/server';
import { getWorkspaceSnapshot, saveEmailLog } from '@/lib/data/repository';
import { sendOrPreviewEmail } from '@/lib/email/provider';

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      templateId: string;
      leadId: string;
      deliveryMode: 'preview' | 'test' | 'live_resend';
      overrideSubject?: string;
      overrideBody?: string;
    };

    const snapshot = await getWorkspaceSnapshot();
    const template = snapshot.emailTemplates.find((t) => t.id === body.templateId);
    const lead = snapshot.leads.find((l) => l.id === body.leadId);

    if (!template || !lead) {
      return NextResponse.json(
        { error: 'Valid templateId and leadId are required' },
        { status: 404 }
      );
    }

    const log = await sendOrPreviewEmail({
      template,
      lead,
      deliveryMode: body.deliveryMode || 'preview',
      overrideSubject: body.overrideSubject,
      overrideBody: body.overrideBody,
    });

    await saveEmailLog(log);

    const statusCode = log.status === 'blocked_no_consent' ? 403 : 200;
    return NextResponse.json({ log }, { status: statusCode });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Email action failed' },
      { status: 400 }
    );
  }
}
