import { describe, it, expect } from 'vitest';
import { inspectLegacyWorkbook } from './legacyImport';
import { resolve } from 'path';
import { readFile } from 'fs/promises';

describe('planilha real de referência', () => {
  it('reproduz as contagens verificadas na análise', async () => {
    const filePath = resolve(process.cwd(), 'Patrimonio App (2).xlsx');
    const buffer = await readFile(filePath);
    const file = new File([buffer], 'Patrimonio App (2).xlsx', {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });

    const preview = await inspectLegacyWorkbook(file);
    expect(preview.summary.totalAssetRows).toBe(17312);
    expect(preview.summary.assetsToImport).toBe(17312);
    expect(preview.summary.totalEventRows).toBe(13635);
    expect(preview.summary.eventsToImport).toBe(13635);
    expect(preview.summary.duplicateGroups).toBe(792);
    expect(preview.summary.roomLikeAssets).toBe(517);
    expect(preview.summary.atypicalPlaquetas).toBe(2);
    expect(preview.summary.assetsWithoutDescription).toBe(0);
    expect(preview.summary.assetsWithoutLocal).toBe(0);
    expect(preview.summary.eventDuplicateIds).toBe(0);
    expect(preview.summary.eventsMissingDate).toBe(0);
    expect(preview.summary.eventsMissingLocal).toBe(0);
    expect(preview.summary.futureEvents).toBeGreaterThanOrEqual(530);
    expect(preview.summary.futureEvents).toBeLessThanOrEqual(590);
    expect(preview.summary.notInCadastro).toBe(1076);
    expect(preview.summary.divergenceEvents).toBe(1331);
    expect(preview.summary.repeatedReadRows).toBe(5663);
    expect(preview.summary.roomsToCreate).toBe(173);
    expect(preview.summary.mergedRoomLabels).toBe(0);
  });
});
