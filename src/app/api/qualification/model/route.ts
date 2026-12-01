import { NextRequest, NextResponse } from 'next/server';
import { getWorkspaceSnapshot, saveQualificationModel } from '@/lib/data/repository';
import { QualificationModel } from '@/types/domain';

export async function GET() {
  const snapshot = await getWorkspaceSnapshot();
  return NextResponse.json({ model: snapshot.qualificationModel });
}

export async function PUT(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<QualificationModel>;
    const snapshot = await getWorkspaceSnapshot();
    const current = snapshot.qualificationModel;

    const nextModel: QualificationModel = {
      ...current,
      name: body.name || current.name,
      mqlThreshold:
        typeof body.mqlThreshold === 'number'
          ? Math.max(0, Math.min(100, body.mqlThreshold))
          : current.mqlThreshold,
      sqlThreshold:
        typeof body.sqlThreshold === 'number'
          ? Math.max(0, Math.min(100, body.sqlThreshold))
          : current.sqlThreshold,
      weights: body.weights ? { ...current.weights, ...body.weights } : current.weights,
      targetIndustries: body.targetIndustries || current.targetIndustries,
      targetPersonas: body.targetPersonas || current.targetPersonas,
      updatedAt: new Date().toISOString(),
    };

    const saved = await saveQualificationModel(nextModel);
    return NextResponse.json({ model: saved });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update model' },
      { status: 400 }
    );
  }
}
