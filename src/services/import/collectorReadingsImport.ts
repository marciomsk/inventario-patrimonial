import { db } from '../../db/database';
import { createId, nowIso } from '../../domain/id';
import { normalizePlaqueta, parseLocal, plaquetaKey } from '../../domain/plaqueta';
import { roomKey } from '../../domain/rooms';
import type { Asset, InventoryEvent, EventResult } from '../../domain/types';

export interface CollectorReadingsPreviewRow {
  linha: number;
  dataHora: string;
  plaqueta: string;
  localBipagem: string;
  observacao: string | null;
  origem: string;
  statusDeduplicacao: 'novo' | 'duplicado';
  resultadoCalculado: EventResult;
  descricaoBem: string | null;
  localOriginalBem: string | null;
  assetId: string | null;
  existingEventId: string | null;
}

export interface CollectorReadingsImportPreview {
  fileName: string;
  fileSize: number;
  totalRows: number;
  validRows: number;
  newReadingsCount: number;
  duplicateReadingsCount: number;
  ignoredRows: number;
  rows: CollectorReadingsPreviewRow[];
  rawRows: Array<{
    dataHora: string;
    plaqueta: string;
    localBipagem: string;
    observacao: string | null;
    origem: string;
  }>;
}

export interface CollectorImportResult {
  importedReadings: number;
  duplicateIgnored: number;
  assetsUpdated: number;
  newAssetsCreated: number;
}

/**
 * Parses a CSV string or array buffer exported from the collector or export page.
 * Expected columns: Data_Hora, Plaqueta, Descricao, Local_Bipagem, Local_Original, Resultado, Observacao, Sessao, Origem
 * Or flexible headers.
 */
export async function parseCollectorReadingsCsv(
  buffer: ArrayBuffer,
  fileName: string
): Promise<CollectorReadingsImportPreview> {
  const decoder = new TextDecoder('utf-8');
  let text = decoder.decode(buffer);
  if (text.charCodeAt(0) === 0xfeff) {
    text = text.slice(1);
  }

  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length === 0) {
    throw new Error('O arquivo CSV está vazio.');
  }

  // Detect delimiter (; or ,)
  const firstLine = lines[0];
  const semicolonCount = (firstLine.match(/;/g) || []).length;
  const commaCount = (firstLine.match(/,/g) || []).length;
  const delimiter = semicolonCount >= commaCount ? ';' : ',';

  // Parse header
  const headers = parseCsvLine(firstLine, delimiter).map((h) => h.trim().toLowerCase());
  
  // Find column indices
  let idxDataHora = headers.findIndex((h) => h.includes('data') || h.includes('hora') || h.includes('timestamp'));
  let idxPlaqueta = headers.findIndex((h) => h.includes('plaqueta') || h.includes('placa'));
  let idxLocalBipagem = headers.findIndex((h) => h.includes('bipagem') || h.includes('local_bipagem') || h.includes('sala_bipagem') || h.includes('local'));
  let idxObservacao = headers.findIndex((h) => h.includes('obs') || h.includes('observacao'));
  let idxOrigem = headers.findIndex((h) => h.includes('origem') || h.includes('source'));

  // Fallback defaults if headers are exact or positional
  if (idxDataHora === -1) idxDataHora = 0;
  if (idxPlaqueta === -1) idxPlaqueta = 1;
  if (idxLocalBipagem === -1) idxLocalBipagem = 3; // default column 3 in standard export
  if (idxObservacao === -1) idxObservacao = 6;
  if (idxOrigem === -1) idxOrigem = 8;

  const startIndex = headers.some((h) => h.includes('plaqueta') || h.includes('data')) ? 1 : 0;

  // Load existing assets and events for deduplication and resolution
  const [assets, existingEvents, rooms] = await Promise.all([
    db.assets.toArray(),
    db.events.toArray(),
    db.rooms.toArray(),
  ]);

  const assetsByPlaquetaKey = new Map<string, Asset>();
  for (const asset of assets) {
    assetsByPlaquetaKey.set(asset.plaquetaKey, asset);
  }

  const roomsByKey = new Map(rooms.map((r) => [r.key, r]));

  // Existing event keys for deduplication: plaquetaKey + normalized timestamp/date
  const existingEventKeys = new Set<string>();
  for (const ev of existingEvents) {
    const timeKey = ev.dataHora ? ev.dataHora.slice(0, 19) : '';
    existingEventKeys.add(`${ev.plaquetaKey}|${timeKey}`);
  }

  const previewRows: CollectorReadingsPreviewRow[] = [];
  const rawRows: Array<{
    dataHora: string;
    plaqueta: string;
    localBipagem: string;
    observacao: string | null;
    origem: string;
  }> = [];

  let validRows = 0;
  let newReadingsCount = 0;
  let duplicateReadingsCount = 0;
  let ignoredRows = 0;

  for (let i = startIndex; i < lines.length; i++) {
    const line = lines[i];
    const cols = parseCsvLine(line, delimiter);
    const rawPlaqueta = cols[idxPlaqueta]?.trim() ?? '';
    const rawDataHora = cols[idxDataHora]?.trim() ?? '';
    const rawLocal = cols[idxLocalBipagem]?.trim() ?? '';
    const rawObs = idxObservacao >= 0 ? cols[idxObservacao]?.trim() ?? null : null;
    const rawOrigem = idxOrigem >= 0 ? cols[idxOrigem]?.trim() ?? 'scanner' : 'scanner';

    if (!rawPlaqueta) {
      ignoredRows++;
      continue;
    }

    const plaquetaNormalized = normalizePlaqueta(rawPlaqueta);
    const pKey = plaquetaKey(plaquetaNormalized);
    const dateParsed = parseDateString(rawDataHora);

    if (!dateParsed) {
      ignoredRows++;
      continue;
    }

    validRows++;

    // Deduplication check
    const timeKey = dateParsed.slice(0, 19);
    const dedupKey = `${pKey}|${timeKey}`;
    const isDuplicate = existingEventKeys.has(dedupKey);

    if (isDuplicate) {
      duplicateReadingsCount++;
    } else {
      newReadingsCount++;
      // Temporarily track in set to prevent duplicates within the same uploaded file
      existingEventKeys.add(dedupKey);
    }

    const asset = assetsByPlaquetaKey.get(pKey) ?? null;
    let resultado: EventResult = 'nao_cadastrado';

    if (asset) {
      const room = roomsByKey.get(roomKey(rawLocal)) ?? null;
      const isDiv = room ? asset.roomId !== room.id : asset.localOriginal.trim().toLowerCase() !== rawLocal.trim().toLowerCase();
      resultado = isDiv ? 'divergente' : 'encontrado';
    }

    previewRows.push({
      linha: i + 1,
      dataHora: dateParsed,
      plaqueta: rawPlaqueta,
      localBipagem: rawLocal || 'Sala não informada',
      observacao: rawObs,
      origem: rawOrigem || 'scanner',
      statusDeduplicacao: isDuplicate ? 'duplicado' : 'novo',
      resultadoCalculado: resultado,
      descricaoBem: asset?.descricao ?? null,
      localOriginalBem: asset?.localOriginal ?? null,
      assetId: asset?.id ?? null,
      existingEventId: null,
    });

    rawRows.push({
      dataHora: dateParsed,
      plaqueta: rawPlaqueta,
      localBipagem: rawLocal || 'Sala não informada',
      observacao: rawObs,
      origem: rawOrigem || 'scanner',
    });
  }

  return {
    fileName,
    fileSize: buffer.byteLength,
    totalRows: lines.length - startIndex,
    validRows,
    newReadingsCount,
    duplicateReadingsCount,
    ignoredRows,
    rows: previewRows,
    rawRows,
  };
}

export async function applyCollectorReadingsImport(
  preview: CollectorReadingsImportPreview,
  activeSessionId: string,
  deviceId: string
): Promise<CollectorImportResult> {
  const [assets, rooms] = await Promise.all([
    db.assets.toArray(),
    db.rooms.toArray(),
  ]);

  const assetsByPlaquetaKey = new Map<string, Asset>();
  for (const asset of assets) {
    assetsByPlaquetaKey.set(asset.plaquetaKey, asset);
  }

  const roomsByKey = new Map(rooms.map((r) => [r.key, r]));

  let importedReadings = 0;
  let duplicateIgnored = 0;
  let assetsUpdated = 0;
  let newAssetsCreated = 0;

  const eventsToAdd: InventoryEvent[] = [];
  const assetsToAdd: Asset[] = [];

  // Check existing events for deduplication in DB
  const existingEvents = await db.events.toArray();
  const existingEventKeys = new Set<string>();
  for (const ev of existingEvents) {
    const timeKey = ev.dataHora ? ev.dataHora.slice(0, 19) : '';
    existingEventKeys.add(`${ev.plaquetaKey}|${timeKey}`);
  }

  for (const row of preview.rawRows) {
    const plaquetaNormalized = normalizePlaqueta(row.plaqueta);
    const pKey = plaquetaKey(plaquetaNormalized);
    const timeKey = row.dataHora.slice(0, 19);
    const dedupKey = `${pKey}|${timeKey}`;

    if (existingEventKeys.has(dedupKey)) {
      duplicateIgnored++;
      continue;
    }
    existingEventKeys.add(dedupKey);

    let asset = assetsByPlaquetaKey.get(pKey);
    let resultado: EventResult = 'nao_cadastrado';
    const parsedLocal = parseLocal(row.localBipagem);
    const room = roomsByKey.get(roomKey(row.localBipagem)) ?? null;

    if (!asset) {
      // Create new asset as manual/unregistered item so it shows up cleanly
      const newAssetId = createId();
      const now = nowIso();
      const newAsset: Asset = {
        id: newAssetId,
        plaqueta: row.plaqueta,
        plaquetaKey: pKey,
        descricao: row.observacao ? `Item coletor: ${row.observacao}` : `Item capturado em ${row.localBipagem}`,
        localOriginal: room ? room.label : row.localBipagem,
        localCodigo: room ? room.codigo : parsedLocal.codigo,
        localNome: room ? room.nome : parsedLocal.nome,
        roomId: room?.id ?? null,
        idPatrimonio: null,
        statusCadastro: 'Não cadastrado',
        observacao: row.observacao,
        legacyStatus: 'pendente',
        legacyUltimaConferencia: row.dataHora,
        legacyAcaoSapiens: '',
        legacyAlerta: '',
        source: 'manual',
        importBatchId: null,
        revisaoPendente: false,
        revisaoMotivos: [],
        ativo: true,
        isManualRegister: true,
        createdAt: now,
        updatedAt: now,
      };
      assetsToAdd.push(newAsset);
      assetsByPlaquetaKey.set(pKey, newAsset);
      asset = newAsset;
      newAssetsCreated++;
      resultado = 'encontrado';
    } else {
      const isDiv = room ? asset.roomId !== room.id : asset.localOriginal.trim().toLowerCase() !== row.localBipagem.trim().toLowerCase();
      resultado = isDiv ? 'divergente' : 'encontrado';
      assetsUpdated++;
    }

    const eventId = createId();
    const event: InventoryEvent = {
      id: eventId,
      plaqueta: row.plaqueta,
      plaquetaKey: pKey,
      assetId: asset.id,
      candidatosAssetIds: [asset.id],
      dataHora: row.dataHora,
      localBipagem: row.localBipagem,
      roomId: room?.id ?? asset.roomId,
      resultado,
      observacao: row.observacao,
      acaoSapiens: null,
      inventorySessionId: activeSessionId,
      deviceId: deviceId || 'collector-pc',
      source: (row.origem as any) || 'scanner',
      legacyEventId: null,
      syncStatus: 'pendente',
      resolvidoManualmente: false,
      createdAt: nowIso(),
    };

    eventsToAdd.push(event);
    importedReadings++;
  }

  // Bulk write to Dexie in transaction
  await db.transaction('rw', [db.assets, db.events], async () => {
    if (assetsToAdd.length > 0) {
      await db.assets.bulkAdd(assetsToAdd);
    }
    if (eventsToAdd.length > 0) {
      await db.events.bulkAdd(eventsToAdd);
    }
  });

  return {
    importedReadings,
    duplicateIgnored,
    assetsUpdated,
    newAssetsCreated,
  };
}

function parseCsvLine(line: string, delimiter: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === delimiter && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current);
  return result;
}

function parseDateString(str: string): string | null {
  if (!str) return null;
  const trimmed = str.trim();
  // Try ISO format
  if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) {
    const d = new Date(trimmed);
    if (!isNaN(d.getTime())) return d.toISOString();
  }
  // Try Brazilian format: DD/MM/YYYY HH:mm:ss or DD/MM/YYYY
  const match = trimmed.match(/^(\d{2})\/(\d{2})\/(\d{4})(?:\s+(\d{2}):(\d{2})(?::(\d{2}))?)?/);
  if (match) {
    const [, day, month, year, hour = '00', minute = '00', second = '00'] = match;
    const iso = `${year}-${month}-${day}T${hour}:${minute}:${second}.000Z`;
    const d = new Date(iso);
    if (!isNaN(d.getTime())) return iso;
  }
  const fallback = new Date(trimmed);
  if (!isNaN(fallback.getTime())) return fallback.toISOString();
  return null;
}
