import { NextRequest, NextResponse } from 'next/server';
import { createLeadRecord } from '@/lib/data/repository';
import { leadCreateSchema } from '@/lib/validation/lead';

export async function POST(request: NextRequest) {
  try {
    const raw = (await request.json()) as Record<string, unknown>;
    const normalizedPayload = {
      ...raw,
      captureSource: 'webhook' as const,
      acquisitionChannel: raw.acquisitionChannel || 'Email',
      utmSource: raw.utmSource || 'external_webhook',
      utmMedium: raw.utmMedium || 'webhook',
      utmCampaign: raw.utmCampaign || 'external_form_capture',
    };

    const parsed = leadCreateSchema.safeParse(normalizedPayload);
    if (!parsed.success) {
      return NextResponse.json(
        {
          accepted: false,
          error: 'Webhook payload validation failed',
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const result = await createLeadRecord(parsed.data);
    if (result.duplicate) {
      return NextResponse.json(
        {
          accepted: false,
          duplicate: true,
          message: `Duplicate email rejected: ${parsed.data.workEmail}`,
          existingLeadId: result.existingLead.id,
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        accepted: true,
        lead: result.lead,
        workflowExecutions: result.workflowExecutions,
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        accepted: false,
        error: err instanceof Error ? err.message : 'Invalid webhook JSON',
      },
      { status: 400 }
    );
  }
}
