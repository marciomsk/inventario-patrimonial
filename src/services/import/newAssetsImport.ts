import { db } from '../../db/database';
import { createId, nowIso } from '../../domain/id';
import { normalizePlaqueta, plaquetaKey, parseLocal } from '../../domain/plaqueta';
import type { Asset } from '../../domain/types';

export interface NewAssetsCsvPreviewItem {
  plaqueta: string;
  descricao: string;
  codigoSala: string;
  nomeSala: string;
  dataAquisicao: string;
  valorAquisicao: number | null;
  numeroSerie: string;
  fornecedor: string;
  notaFiscal: string;
  exists: boolean;
  isNew: boolean;
  hasChanges: boolean;
}

export interface NewAssetsCsvPreview {
  fileName: string;
  fileSize: number;
  totalRows: number;
  validRows: number;
  ignoredRows: number;
  newAssetsCount: number;
  updatedAssetsCount: number;
  unchangedCount: number;
  items: NewAssetsCsvPreviewItem[];
}

export function downloadNewAssetsTemplate() {
  const header = 'Plaqueta;Descricao;Codigo_Sala;Nome_Sala;Data_Aquisicao;Valor_Aquisicao;Numero_Serie;Fornecedor;Nota_Fiscal';
  const example = '012345;COMPUTADOR CORE I7 16GB;0589;PRAIA PARK - CASCATAS;15/05/2024;4500.00;SN987654321;DELL COMPUTADORES DO BRASIL LTDA;12345';
  const csvContent = '\uFEFF' + header + '\n' + example + '\n';
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'modelo_aquisicoes_bens.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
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
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

export async function parseNewAssetsCsv(buffer: ArrayBuffer, fileName: string): Promise<NewAssetsCsvPreview> {
  const decoder = new TextDecoder('utf-8');
  let text = decoder.decode(buffer);
  if (text.charCodeAt(0) === 0xfeff) {
    text = text.slice(1);
  }

  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length > 0);
  if (lines.length === 0) {
    throw new Error('O arquivo CSV está vazio.');
  }

  const firstLine = lines[0];
  const semicolonCount = (firstLine.match(/;/g) || []).length;
  const commaCount = (firstLine.match(/,/g) || []).length;
  const delimiter = semicolonCount >= commaCount ? ';' : ',';

  const headers = parseCsvLine(firstLine, delimiter).map((h) => h.toLowerCase());
  
  // Find column indices
  const getIdx = (candidates: string[]) => {
    return headers.findIndex((h) => candidates.some((c) => h.includes(c)));
  };

  const idxPlaqueta = getIdx(['plaqueta']);
  const idxDescricao = getIdx(['descricao', 'descrição']);
  const idxCodigoSala = getIdx(['codigo_sala', 'cod_sala', 'sala_codigo']);
  const idxNomeSala = getIdx(['nome_sala', 'sala_nome', 'local']);
  const idxDataAquisicao = getIdx(['data_aquisicao', 'data']);
  const idxValorAquisicao = getIdx(['valor_aquisicao', 'valor']);
  const idxNumeroSerie = getIdx(['numero_serie', 'serie', 'n_serie']);
  const idxFornecedor = getIdx(['fornecedor']);
  const idxNotaFiscal = getIdx(['nota_fiscal', 'nf']);

  if (idxPlaqueta === -1) {
    throw new Error('Coluna "Plaqueta" não encontrada no cabeçalho do CSV.');
  }

  const existingAssets = await db.assets.toArray();
  const assetMap = new Map<string, Asset>();
  for (const asset of existingAssets) {
    assetMap.set(plaquetaKey(asset.plaqueta), asset);
  }

  const items: NewAssetsCsvPreviewItem[] = [];
  let validRows = 0;
  let ignoredRows = 0;
  let newAssetsCount = 0;
  let updatedAssetsCount = 0;
  let unchangedCount = 0;

  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i], delimiter);
    const rawPlaq = cols[idxPlaqueta] ?? '';
    const plaqueta = normalizePlaqueta(rawPlaq);
    if (!plaqueta) {
      ignoredRows++;
      continue;
    }

    const descricao = idxDescricao !== -1 ? cols[idxDescricao] ?? '' : '';
    const codigoSala = idxCodigoSala !== -1 ? cols[idxCodigoSala] ?? '' : '';
    const nomeSala = idxNomeSala !== -1 ? cols[idxNomeSala] ?? '' : '';
    const dataAquisicao = idxDataAquisicao !== -1 ? cols[idxDataAquisicao] ?? '' : '';
    
    let valorAquisicao: number | null = null;
    if (idxValorAquisicao !== -1 && cols[idxValorAquisicao]) {
      const v = cols[idxValorAquisicao].replace(/\./g, '').replace(',', '.').replace(/[^\d.-]/g, '');
      const parsedVal = parseFloat(v);
      if (!isNaN(parsedVal)) valorAquisicao = parsedVal;
    }

    const numeroSerie = idxNumeroSerie !== -1 ? cols[idxNumeroSerie] ?? '' : '';
    const fornecedor = idxFornecedor !== -1 ? cols[idxFornecedor] ?? '' : '';
    const notaFiscal = idxNotaFiscal !== -1 ? cols[idxNotaFiscal] ?? '' : '';

    validRows++;
    const pKey = plaquetaKey(plaqueta);
    const existing = assetMap.get(pKey);

    if (!existing) {
      newAssetsCount++;
      items.push({
        plaqueta,
        descricao,
        codigoSala,
        nomeSala,
        dataAquisicao,
        valorAquisicao,
        numeroSerie,
        fornecedor,
        notaFiscal,
        exists: false,
        isNew: true,
        hasChanges: true,
      });
    } else {
      // Check if there are any changes in provided fields
      let hasChanges = false;
      if (descricao && descricao !== existing.descricao) hasChanges = true;
      if (dataAquisicao && dataAquisicao !== existing.dataAquisicao) hasChanges = true;
      // We can also check other fields if stored or just treat existing as update candidate
      if (hasChanges || descricao || dataAquisicao || valorAquisicao !== null || numeroSerie || fornecedor || notaFiscal || codigoSala || nomeSala) {
        // Any non-empty fields in csv can be considered an update
        hasChanges = true;
      }

      if (hasChanges) {
        updatedAssetsCount++;
      } else {
        unchangedCount++;
      }

      items.push({
        plaqueta,
        descricao: descricao || existing.descricao,
        codigoSala,
        nomeSala,
        dataAquisicao: dataAquisicao || (existing.dataAquisicao ?? ''),
        valorAquisicao,
        numeroSerie,
        fornecedor,
        notaFiscal,
        exists: true,
        isNew: false,
        hasChanges,
      });
    }
  }

  return {
    fileName,
    fileSize: buffer.byteLength,
    totalRows: lines.length - 1,
    validRows,
    ignoredRows,
    newAssetsCount,
    updatedAssetsCount,
    unchangedCount,
    items,
  };
}

export async function applyNewAssetsCsvImport(preview: NewAssetsCsvPreview): Promise<{ inserted: number; updated: number }> {
  let inserted = 0;
  let updated = 0;

  await db.transaction('rw', [db.assets, db.rooms, db.importBatches], async () => {
    const batchId = createId();
    const now = nowIso();

    await db.importBatches.add({
      id: batchId,
      origem: 'csv-senior', // or custom
      fileName: preview.fileName,
      startedAt: now,
      finishedAt: now,
      status: 'concluido',
      totalRows: preview.totalRows,
      importedAssets: preview.newAssetsCount + preview.updatedAssetsCount,
      importedEvents: 0,
      ignored: preview.ignoredRows,
      duplicates: 0,
      warnings: [],
      errorMessage: null,
    });

    const existingRooms = await db.rooms.toArray();
    const roomsByKey = new Map(existingRooms.map((r) => [r.key, r]));

    for (const item of preview.items) {
      const pKey = plaquetaKey(item.plaqueta);
      const existingAsset = await db.assets.where('plaquetaKey').equals(pKey).first();

      // Determine Room
      let roomId = existingAsset?.roomId ?? null;
      let localOriginal = existingAsset?.localOriginal ?? '';
      let localCodigo = existingAsset?.localCodigo ?? null;
      let localNome = existingAsset?.localNome ?? '';

      if (item.codigoSala || item.nomeSala) {
        const fullLocal = item.codigoSala && item.nomeSala 
          ? `${item.codigoSala} - ${item.nomeSala}` 
          : item.codigoSala || item.nomeSala;
        
        const parsedLocal = parseLocal(fullLocal);
        const rKey = parsedLocal.codigo ? `C:${parsedLocal.codigo}` : `N:${parsedLocal.nome.toLocaleUpperCase('pt-BR')}`;
        
        let room = roomsByKey.get(rKey);
        if (!room) {
          const newRoomId = createId();
          const newRoom = {
            id: newRoomId,
            key: rKey,
            codigo: parsedLocal.codigo,
            nome: parsedLocal.nome,
            label: parsedLocal.bruto,
            aliases: [parsedLocal.bruto],
            createdAt: now,
            updatedAt: now,
          };
          await db.rooms.add(newRoom);
          roomsByKey.set(rKey, newRoom);
          room = newRoom;
        }
        roomId = room.id;
        localOriginal = room.label;
        localCodigo = room.codigo;
        localNome = room.nome;
      }

      if (!existingAsset) {
        // Insert new asset
        const newAsset: Asset = {
          id: createId(),
          plaqueta: item.plaqueta,
          plaquetaKey: pKey,
          descricao: item.descricao || 'BEM IMPORTADO VIA CSV',
          localOriginal: localOriginal || '0000 - SEM SALA',
          localCodigo,
          localNome: localNome || 'SEM SALA',
          roomId,
          idPatrimonio: null,
          statusCadastro: 'ATIVO',
          observacao: [
            item.numeroSerie ? `Série: ${item.numeroSerie}` : '',
            item.fornecedor ? `Fornecedor: ${item.fornecedor}` : '',
            item.notaFiscal ? `NF: ${item.notaFiscal}` : '',
          ].filter(Boolean).join(' | ') || null,
          legacyStatus: 'pendente',
          legacyUltimaConferencia: null,
          legacyAcaoSapiens: '',
          legacyAlerta: '',
          source: 'csv-senior',
          importBatchId: batchId,
          revisaoPendente: false,
          revisaoMotivos: [],
          ativo: true,
          isManualRegister: false,
          dataAquisicao: item.dataAquisicao || null,
          createdAt: now,
          updatedAt: now,
        };
        await db.assets.add(newAsset);
        inserted++;
      } else {
        // Upsert incremental: update only provided fields without clearing history, maintenances or CMBs
        const updates: Partial<Asset> = {
          updatedAt: now,
        };
        if (item.descricao) updates.descricao = item.descricao;
        if (item.dataAquisicao) updates.dataAquisicao = item.dataAquisicao;
        if (roomId) {
          updates.roomId = roomId;
          updates.localOriginal = localOriginal;
          updates.localCodigo = localCodigo;
          updates.localNome = localNome;
        }

        const extraObs = [
          item.numeroSerie ? `Série: ${item.numeroSerie}` : '',
          item.fornecedor ? `Fornecedor: ${item.fornecedor}` : '',
          item.notaFiscal ? `NF: ${item.notaFiscal}` : '',
        ].filter(Boolean).join(' | ');

        if (extraObs) {
          updates.observacao = existingAsset.observacao ? `${existingAsset.observacao} | ${extraObs}` : extraObs;
        }

        await db.assets.update(existingAsset.id, updates);
        updated++;
      }
    }
  });

  return { inserted, updated };
}
