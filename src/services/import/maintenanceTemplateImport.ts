import { db } from '../../db/database';
import { createId, nowIso } from '../../domain/id';
import { cleanText, normalizePlaqueta, plaquetaKey } from '../../domain/plaqueta';
import type { Maintenance } from '../../domain/types';

export interface MaintenanceImportPreview {
  fileName: string;
  fileSize: number;
  totalRows: number;
  validRows: number;
  ignoredRows: number;
  newMaintenancesCount: number;
  duplicateCount: number;
  maintenances: Omit<Maintenance, 'id' | 'numeroDocumento' | 'createdAt' | 'updatedAt'>[];
}

export function downloadMaintenanceTemplate() {
  const header = 'Plaqueta;Data;Manutencao_Proposta;Fornecedor;Valor_Pecas;Valor_Servicos;OC_Servicos;NF_Servicos;OC_Pecas;NF_Pecas';
  const example = '012345;15/05/2026;MANUTENCAO CORRETIVA DE EQUIPAMENTO;FORNECEDOR EXEMPLO LTDA;150.00;300.00;OC12345;NF9876;OC12346;NF9877';
  const csvContent = '\uFEFF' + header + '\n' + example + '\n';
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'modelo_manutencoes.csv';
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
  return result.map((c) => c.replace(/^"|"$/g, '').trim());
}

/** Converte valor no formato brasileiro ("1.689,00" ou "1689,00" ou "50,00" ou "0,00") para number. */
export function parseBrazilianCurrency(value: unknown): number {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  if (!value) return 0;
  const str = String(value).trim().replace('R$', '').trim();
  if (!str) return 0;
  const normalized = str.replace(/\./g, '').replace(',', '.');
  const num = parseFloat(normalized);
  return Number.isFinite(num) ? num : 0;
}

/** Converte data DD/MM/AAAA para ISO ao meio-dia local para evitar recuo de UTC-3 */
export function parseModelDate(value: unknown): string {
  const str = cleanText(value);
  if (!str || str === '00/00/0000' || str === '__/__/____') return new Date().toISOString();
  const parts = str.split('/');
  if (parts.length === 3) {
    const [d, m, y] = parts;
    const dateObj = new Date(parseInt(y, 10), parseInt(m, 10) - 1, parseInt(d, 10), 12, 0, 0);
    return !Number.isNaN(dateObj.getTime()) ? dateObj.toISOString() : new Date().toISOString();
  }
  return new Date().toISOString();
}

export async function parseMaintenanceTemplateCsv(buffer: ArrayBuffer, fileName: string): Promise<MaintenanceImportPreview> {
  const decoder = new TextDecoder('utf-8');
  let text = decoder.decode(buffer);
  if (text.charCodeAt(0) === 0xfeff) {
    text = text.slice(1);
  }

  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length > 0);
  if (lines.length === 0) {
    throw new Error('O arquivo CSV de manutenções está vazio.');
  }

  const firstLine = lines[0];
  const semicolonCount = (firstLine.match(/;/g) || []).length;
  const commaCount = (firstLine.match(/,/g) || []).length;
  const delimiter = semicolonCount >= commaCount ? ';' : ',';

  const headers = parseCsvLine(firstLine, delimiter).map((h) => h.toLowerCase());
  const getIdx = (candidates: string[]) => headers.findIndex((h) => candidates.some((c) => h.includes(c)));

  const idxPlaqueta = getIdx(['plaqueta']);
  const idxData = getIdx(['data']);
  const idxManutencao = getIdx(['manutencao_proposta', 'manutencao', 'proposta', 'descricao']);
  const idxFornecedor = getIdx(['fornecedor']);
  const idxValorPecas = getIdx(['valor_pecas', 'pecas']);
  const idxValorServicos = getIdx(['valor_servicos', 'servicos']);
  const idxOcServicos = getIdx(['oc_servicos', 'ocservicos']);
  const idxNfServicos = getIdx(['nf_servicos', 'nfservicos']);
  const idxOcPecas = getIdx(['oc_pecas', 'ocpecas']);
  const idxNfPecas = getIdx(['nf_pecas', 'nfpecas']);

  if (idxPlaqueta === -1) {
    throw new Error('Coluna "Plaqueta" não encontrada no cabeçalho do CSV.');
  }

  // Load existing maintenances for duplicate check
  const existingMaintenances = await db.maintenances.toArray();
  const existingSet = new Set(
    existingMaintenances.map(
      (m) =>
        `${plaquetaKey(m.plaqueta)}|${m.dataSolicitacao.substring(0, 10)}|${m.valorOrcado}|${m.manutencaoProposta.toLocaleUpperCase('pt-BR')}`,
    ),
  );

  const maintenances: Omit<Maintenance, 'id' | 'numeroDocumento' | 'createdAt' | 'updatedAt'>[] = [];
  let validRows = 0;
  let ignoredRows = 0;
  let duplicateCount = 0;

  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i], delimiter);
    const rawPlaq = cols[idxPlaqueta] ?? '';
    const plaqueta = normalizePlaqueta(rawPlaq);
    if (!plaqueta) {
      ignoredRows++;
      continue;
    }

    validRows++;
    const dataSolicitacao = idxData !== -1 ? parseModelDate(cols[idxData]) : new Date().toISOString();
    const manutencaoProposta = idxManutencao !== -1 ? cols[idxManutencao] ?? 'MANUTENCAO' : 'MANUTENCAO';
    const fornecedor = idxFornecedor !== -1 ? cols[idxFornecedor] ?? 'NÃO INFORMADO' : 'NÃO INFORMADO';
    const valorPecas = idxValorPecas !== -1 ? parseBrazilianCurrency(cols[idxValorPecas]) : 0;
    const valorServicos = idxValorServicos !== -1 ? parseBrazilianCurrency(cols[idxValorServicos]) : 0;
    const valorOrcado = valorPecas + valorServicos;

    const ocServicos = idxOcServicos !== -1 ? cols[idxOcServicos] || null : null;
    const nfServicos = idxNfServicos !== -1 ? cols[idxNfServicos] || null : null;
    const ocProdutos = idxOcPecas !== -1 ? cols[idxOcPecas] || null : null;
    const nfPecas = idxNfPecas !== -1 ? cols[idxNfPecas] || null : null;

    const key = `${plaquetaKey(plaqueta)}|${dataSolicitacao.substring(0, 10)}|${valorOrcado}|${manutencaoProposta.toLocaleUpperCase('pt-BR')}`;

    if (existingSet.has(key)) {
      duplicateCount++;
    } else {
      existingSet.add(key);
      maintenances.push({
        assetId: null,
        plaqueta,
        dataSolicitacao,
        manutencaoProposta,
        fornecedor,
        codigoFornecedor: null,
        numeroManutencaoSenior: null,
        nfPecas,
        nfServicos,
        valorPecas,
        valorServicos,
        valorOrcado,
        valorBemNovo: null,
        status: 'CONCLUIDO',
        ocServicos,
        ocProdutos,
        observacoes: 'Importado via planilha modelo de manutenções',
      });
    }
  }

  return {
    fileName,
    fileSize: buffer.byteLength,
    totalRows: lines.length - 1,
    validRows,
    ignoredRows,
    newMaintenancesCount: maintenances.length,
    duplicateCount,
    maintenances,
  };
}

export async function applyMaintenanceTemplateImport(preview: MaintenanceImportPreview): Promise<number> {
  const assets = await db.assets.toArray();
  const assetMap = new Map<string, string>();
  for (const a of assets) {
    assetMap.set(a.plaquetaKey, a.id);
  }

  const now = nowIso();
  const rows: Maintenance[] = [];

  for (const m of preview.maintenances) {
    const assetId = assetMap.get(plaquetaKey(m.plaqueta)) ?? null;
    const numeroDocumento = `Mnt Model ${Math.floor(Math.random() * 90000 + 10000)}/${new Date().getFullYear()}`;

    rows.push({
      ...m,
      id: createId(),
      numeroDocumento,
      assetId,
      createdAt: now,
      updatedAt: now,
    });
  }

  if (rows.length > 0) {
    await db.maintenances.bulkAdd(rows);
  }

  return rows.length;
}
