import { NextRequest, NextResponse } from 'next/server';
import { createLeadRecord } from '@/lib/data/repository';
import { mapCsvRowToLeadInput, parseLeadsCsv } from '@/lib/validation/lead';
import { Lead, WorkflowExecution } from '@/types/domain';

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { csvText?: string };
    if (!body.csvText || typeof body.csvText !== 'string') {
      return NextResponse.json({ error: 'csvText string is required' }, { status: 400 });
    }

    const parsedCsv = parseLeadsCsv(body.csvText);
    const imported: Lead[] = [];
    const duplicates: { rowNumber: number; email: string }[] = [];
    const errors: { rowNumber: number; message: string }[] = [...parsedCsv.errors];
    const workflowExecutions: WorkflowExecution[] = [];

    for (let i = 0; i < parsedCsv.rows.length; i++) {
      const rowNum = i + 2;
      const mapped = mapCsvRowToLeadInput(parsedCsv.rows[i]);
      if (!mapped.valid) {
        errors.push({ rowNumber: rowNum, message: mapped.error });
        continue;
      }

      const res = await createLeadRecord(mapped.data);
      if (res.duplicate) {
        duplicates.push({ rowNumber: rowNum, email: mapped.data.workEmail });
      } else {
        imported.push(res.lead);
        workflowExecutions.push(...res.workflowExecutions);
      }
    }

    return NextResponse.json({
      importedCount: imported.length,
      duplicateCount: duplicates.length,
      errorCount: errors.length,
      imported,
      duplicates,
      errors,
      workflowExecutions,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to parse CSV import' },
      { status: 400 }
    );
  }
}
