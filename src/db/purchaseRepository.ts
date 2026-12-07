import { db } from '../db/database';
import { createId, nowIso } from '../domain/id';
import type { PurchaseRequest } from '../domain/types';

export async function listPurchaseRequests(): Promise<PurchaseRequest[]> {
  return await db.purchaseRequests.orderBy('dataSolicitacao').reverse().toArray();
}

export async function getPurchaseRequest(id: string): Promise<PurchaseRequest | undefined> {
  return await db.purchaseRequests.get(id);
}

export async function createPurchaseRequest(
  data: Omit<PurchaseRequest, 'id' | 'createdAt' | 'updatedAt' | 'valorTotal'> & { valorTotal?: number }
): Promise<PurchaseRequest> {
  const now = nowIso();
  const id = createId();

  const valorTotal = data.itens.reduce((sum, item) => sum + (item.quantidade * (item.valorUnitario ?? 0)), 0);

  const request: PurchaseRequest = {
    ...data,
    id,
    valorTotal,
    createdAt: now,
    updatedAt: now,
  };

  await db.purchaseRequests.add(request);
  return request;
}

export async function updatePurchaseRequest(
  id: string,
  changes: Partial<Omit<PurchaseRequest, 'id' | 'createdAt' | 'updatedAt'>>
): Promise<void> {
  const existing = await db.purchaseRequests.get(id);
  if (!existing) throw new Error('Solicitação de compra não encontrada.');

  const updatedItens = changes.itens ?? existing.itens;
  const valorTotal = updatedItens.reduce((sum, item) => sum + (item.quantidade * (item.valorUnitario ?? 0)), 0);

  await db.purchaseRequests.update(id, {
    ...changes,
    valorTotal,
    updatedAt: nowIso(),
  });
}

export async function deletePurchaseRequest(id: string): Promise<void> {
  await db.purchaseRequests.delete(id);
}

export async function generateNextPurchaseDocumentNumber(): Promise<string> {
  const all = await db.purchaseRequests.toArray();
  const year = new Date().getFullYear();
  const currentYearPrefix = `/${year}`;
  
  let maxSeq = 0;
  for (const req of all) {
    if (req.numeroDocumento && req.numeroDocumento.includes(currentYearPrefix)) {
      const parts = req.numeroDocumento.split('/');
      const num = parseInt(parts[0] ?? '0', 10);
      if (!isNaN(num) && num > maxSeq) {
        maxSeq = num;
      }
    }
  }

  const nextSeq = maxSeq + 1;
  const padded = String(nextSeq).padStart(5, '0');
  return `${padded}/${year}`;
}
