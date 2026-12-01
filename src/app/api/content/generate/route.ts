import { NextRequest, NextResponse } from 'next/server';
import { generateMarketingContent } from '@/lib/content/generator';
import { saveContentAssets } from '@/lib/data/repository';
import {
  BuyerPersona,
  CampaignObjective,
  ContentFormat,
  ContentTone,
} from '@/types/domain';

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      format: ContentFormat;
      persona: BuyerPersona;
      tone: ContentTone;
      objective: CampaignObjective;
      variationCount?: number;
      customContext?: string;
    };

    const bundle = await generateMarketingContent(body);
    await saveContentAssets(bundle.variations);

    return NextResponse.json(bundle);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Content generation failed' },
      { status: 400 }
    );
  }
}
