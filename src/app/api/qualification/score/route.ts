import { NextRequest, NextResponse } from 'next/server';
import { rescoreLeads } from '@/lib/data/repository';
import { QualificationModel } from '@/types/domain';

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      leadId?: string;
      model?: QualificationModel;
    };
    const updatedLeads = await rescoreLeads(body.leadId, body.model);
    return NextResponse.json({
      rescoredCount: updatedLeads.length,
      leads: updatedLeads,
      qualification: updatedLeads[0]
        ? {
            fitScore: updatedLeads[0].fitScore,
            isMql: updatedLeads[0].isMql,
            reasoning: updatedLeads[0].qualificationReasoning,
          }
        : null,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to score lead(s)' },
      { status: 400 }
    );
  }
}
