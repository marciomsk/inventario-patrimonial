import type { Asset, InventoryEvent } from '../domain/types';
import { formatDateTime } from '../domain/format';
import { RESULT_LABELS } from '../domain/constants';
import { downloadText, timestampForFilename } from './download';
import { toCsv, type CsvColumn } from './export';

export interface ExportSessionReadingsOptions {
  startDate?: string; // YYYY-MM-DD
  endDate?: string;   // YYYY-MM-DD
  scannerOnly?: boolean;
}

export function exportSessionReadingsFilteredCsv(
  events: InventoryEvent[],
  assetsById: Map<string, Asset>,
  sessionId: string,
  options: ExportSessionReadingsOptions = {}
): { filename: string; count: number } {
  const { startDate, endDate, scannerOnly = true } = options;

  const filtered = events.filter((e) => {
    if (e.inventorySessionId !== sessionId) return false;
    if (scannerOnly && e.source !== 'scanner') return false;

    if (startDate || endDate) {
      const datePart = e.dataHora.slice(0, 10); // YYYY-MM-DD
      if (startDate && datePart < startDate) return false;
      if (endDate && datePart > endDate) return false;
    }

    return true;
  });

  const columns: CsvColumn<InventoryEvent>[] = [
    { header: 'Data_Hora', value: (e) => formatDateTime(e.dataHora) },
    { header: 'Plaqueta', value: (e) => e.plaqueta },
    { header: 'Descricao', value: (e) => (e.assetId ? assetsById.get(e.assetId)?.descricao : '') },
    { header: 'Local_Bipagem', value: (e) => e.localBipagem },
    {
      header: 'Local_Original',
      value: (e) => (e.assetId ? assetsById.get(e.assetId)?.localOriginal : ''),
    },
    { header: 'Resultado', value: (e) => RESULT_LABELS[e.resultado] },
    { header: 'Observacao', value: (e) => e.observacao },
    { header: 'Sessao', value: (e) => e.inventorySessionId },
    { header: 'Origem', value: (e) => e.source },
  ];

  const content = toCsv(filtered, columns);
  const suffix = timestampForFilename();
  const filename = `leituras_sessao_${suffix}.csv`;
  downloadText(content, filename, 'text/csv;charset=utf-8');

  return { filename, count: filtered.length };
}
