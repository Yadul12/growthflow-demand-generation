import { NextRequest, NextResponse } from 'next/server';
import { createLeadRecord, getWorkspaceSnapshot } from '@/lib/data/repository';
import { findDuplicateLead, leadCreateSchema } from '@/lib/validation/lead';

export async function GET(request: NextRequest) {
  const email = request.nextUrl.searchParams.get('email');
  const snapshot = await getWorkspaceSnapshot();

  if (email) {
    const existing = findDuplicateLead(snapshot.leads, email);
    return NextResponse.json({
      duplicate: Boolean(existing),
      lead: existing || null,
    });
  }

  return NextResponse.json({
    leads: snapshot.leads,
    total: snapshot.leads.length,
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = leadCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Validation failed',
          issues: parsed.error.issues.map((i) => ({
            field: i.path.join('.'),
            message: i.message,
          })),
        },
        { status: 400 }
      );
    }

    const result = await createLeadRecord(parsed.data);
    if (result.duplicate) {
      return NextResponse.json(
        {
          error: `Duplicate work email detected: ${parsed.data.workEmail} already exists in CRM.`,
          duplicate: true,
          existingLead: result.existingLead,
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        lead: result.lead,
        workflowExecutions: result.workflowExecutions,
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Invalid request payload' },
      { status: 400 }
    );
  }
}
