import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createCampaignRecord, getWorkspaceSnapshot } from '@/lib/data/repository';
import { CAMPAIGN_CHANNELS } from '@/types/domain';

const createCampaignSchema = z.object({
  name: z.string().trim().min(3),
  channel: z.enum(CAMPAIGN_CHANNELS as [string, ...string[]]),
  status: z.enum(['Draft', 'Active', 'Paused', 'Completed']).default('Active'),
  budget: z.coerce.number().min(0),
  spent: z.coerce.number().min(0).default(0),
  visitors: z.coerce.number().int().min(0).default(0),
  targetAudience: z.string().trim().min(3),
  owner: z.string().trim().min(2),
  startDate: z.string().trim().min(4),
  endDate: z.string().trim().min(4),
  objective: z.string().trim().min(3),
});

export async function GET() {
  const snapshot = await getWorkspaceSnapshot();
  return NextResponse.json({ campaigns: snapshot.campaigns });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createCampaignSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const campaign = await createCampaignRecord({
      ...parsed.data,
      channel: parsed.data.channel as (typeof CAMPAIGN_CHANNELS)[number],
      contentSchedule: [],
    });

    return NextResponse.json({ campaign }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to create campaign' },
      { status: 400 }
    );
  }
}
