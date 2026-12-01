import { NextRequest, NextResponse } from 'next/server';
import { getWorkspaceSnapshot, saveLandingVariant } from '@/lib/data/repository';
import { LandingVariant } from '@/types/domain';

export async function GET() {
  const snapshot = await getWorkspaceSnapshot();
  return NextResponse.json({ variants: snapshot.landingVariants });
}

export async function PUT(request: NextRequest) {
  try {
    const body = (await request.json()) as LandingVariant;
    if (body.id !== 'variant_a' && body.id !== 'variant_b') {
      return NextResponse.json({ error: 'Invalid variant id' }, { status: 400 });
    }
    const saved = await saveLandingVariant(body);
    return NextResponse.json({ variant: saved });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update variant' },
      { status: 400 }
    );
  }
}
