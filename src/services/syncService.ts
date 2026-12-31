import { db } from '../db/database';
import { getSupabaseClient, isSupabaseConfigured } from './supabaseClient';
import { nowIso } from '../domain/id';
import type { SyncEntity } from '../domain/types';

export interface SyncResult {
  success: boolean;
  message: string;
  pushedCount: number;
  pulledCount: number;
  pendingCount: number;
}

function toSnakeCase(obj: Record<string, any>): Record<string, any> {
  const result: Record<string, any> = {};
  for (const key of Object.keys(obj)) {
    // Evita conversões erradas em chaves compostas ou já em snake_case
    const snakeKey = key
      .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
      .toLowerCase();
    result[snakeKey] = obj[key];
  }
  return result;
}

function toCamelCase(obj: Record<string, any>): Record<string, any> {
  const result: Record<string, any> = {};
  for (const key of Object.keys(obj)) {
    const camelKey = key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
    result[camelKey] = obj[key];
  }
  return result;
}

export async function getLastSyncTimestamp(): Promise<string | null> {
  const row = await db.settings.get('lastBackupAt');
  return (row?.value as string) || null;
}

export async function setLastSyncTimestamp(iso: string): Promise<void> {
  await db.settings.put({ key: 'lastBackupAt', value: iso, updatedAt: nowIso() });
}

export async function getPendingSyncCount(): Promise<number> {
  const queue = await db.syncQueue.where('status').equals('pendente').toArray();
  return queue.length;
}

export async function queueSyncItem(entity: string, entityId: string, operation: 'upsert' | 'delete'): Promise<void> {
  await db.syncQueue.put({
    id: `${entity}_${entityId}_${Date.now()}`,
    entity: entity as SyncEntity,
    entityId,
    operation,
    payload: null,
    status: 'pendente',
    attempts: 0,
    lastError: null,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  });
}

export async function synchronizeWithSupabase(): Promise<SyncResult> {
  const configured = isSupabaseConfigured;
  if (!configured) {
    const pending = await getPendingSyncCount();
    return {
      success: true,
      message: 'Supabase não configurado. Operando 100% local (offline-first).',
      pushedCount: 0,
      pulledCount: 0,
      pendingCount: pending,
    };
  }

  const client = getSupabaseClient();
  if (!client) {
    const pending = await getPendingSyncCount();
    return {
      success: false,
      message: 'Não foi possível inicializar o cliente Supabase.',
      pushedCount: 0,
      pulledCount: 0,
      pendingCount: pending,
    };
  }

  try {
    const queueItems = await db.syncQueue.where('status').equals('pendente').toArray();
    let pushedCount = 0;

    for (const item of queueItems) {
      const tableMap: Record<string, any> = {
        assets: db.assets,
        events: db.events,
        sessions: db.sessions,
        rooms: db.rooms,
        maintenances: db.maintenances,
        movementNotices: db.movementNotices,
        purchaseRequests: db.purchaseRequests,
        donations: db.donations,
        transferRequests: db.transferRequests,
        settings: db.settings,
      };

      const table = tableMap[item.entity];
      if (!table) continue;

      const record = await table.get(item.entityId);
      if (!record && item.operation === 'upsert') continue;

      const supabaseTableName = getSupabaseTableName(item.entity);

      if (item.operation === 'upsert' && record) {
        const payload = toSnakeCase(record);
        payload.updated_at = nowIso();

        const { error } = await client.from(supabaseTableName).upsert(payload);
        if (error) {
          console.error(`Erro no push de ${item.entity}:`, error);
          await db.syncQueue.update(item.id, { status: 'erro', lastError: error.message || String(error) });
          continue;
        }
      } else if (item.operation === 'delete') {
        const { error } = await client.from(supabaseTableName).delete().eq('id', item.entityId);
        if (error) {
          console.error(`Erro no delete remoto de ${item.entity}:`, error);
          await db.syncQueue.update(item.id, { status: 'erro', lastError: error.message || String(error) });
          continue;
        }
      }

      await db.syncQueue.delete(item.id);
      pushedCount++;
    }

    const lastSync = (await getLastSyncTimestamp()) || '1970-01-01T00:00:00.000Z';
    const nowSync = nowIso();
    let pulledCount = 0;

    const tablesToPull = [
      { dexie: db.assets, supabase: 'assets' },
      { dexie: db.events, supabase: 'inventory_events' },
      { dexie: db.sessions, supabase: 'inventory_sessions' },
      { dexie: db.rooms, supabase: 'rooms' },
      { dexie: db.maintenances, supabase: 'maintenances' },
      { dexie: db.movementNotices, supabase: 'movement_notices' },
      { dexie: db.purchaseRequests, supabase: 'purchase_requests' },
      { dexie: db.donations, supabase: 'donations' },
      { dexie: db.transferRequests, supabase: 'transfer_requests' },
    ];

    for (const t of tablesToPull) {
      let page = 0;
      const pageSize = 1000;
      let allTableData: any[] = [];

      while (true) {
        const from = page * pageSize;
        const to = from + pageSize - 1;

        const { data, error } = await client
          .from(t.supabase)
          .select('*')
          .gt('updated_at', lastSync)
          .range(from, to);

        if (error) {
          console.error(`Erro no pull de ${t.supabase}:`, error);
          break;
        }

        if (!data || data.length === 0) {
          break;
        }

        allTableData = allTableData.concat(data);
        if (data.length < pageSize) {
          break;
        }
        page++;
      }

      console.log('[SYNC PULL]', t.supabase, 'baixados:', allTableData.length);

      if (allTableData.length > 0) {
        const camelRecords = allTableData.map((row) => toCamelCase(row));
        for (const record of camelRecords) {
          await t.dexie.put(record as any);
          pulledCount++;
        }
      }
    }

    await setLastSyncTimestamp(nowSync);
    const pending = await getPendingSyncCount();

    return {
      success: true,
      message: `Sincronização concluída com sucesso. Enviados: ${pushedCount}, Recebidos: ${pulledCount}.`,
      pushedCount,
      pulledCount,
      pendingCount: pending,
    };
  } catch (err: any) {
    const pending = await getPendingSyncCount();
    return {
      success: false,
      message: `Erro de conexão / sincronização: ${err?.message || err}`,
      pushedCount: 0,
      pulledCount: 0,
      pendingCount: pending,
    };
  }
}

export async function uploadInitialDatasetToSupabase(onProgress?: (msg: string) => void): Promise<Record<string, number>> {
  console.log('[SYNC] Iniciando carga inicial...', { hasClient: Boolean(getSupabaseClient()), url: import.meta.env.VITE_SUPABASE_URL });
  const configured = isSupabaseConfigured;
  if (!configured) {
    throw new Error('Supabase não configurado.');
  }
  const client = getSupabaseClient();
  if (!client) {
    throw new Error('Cliente Supabase indisponível.');
  }

  const entities = [
    { name: 'bens (assets)', table: db.assets, supabaseTable: 'assets' },
    { name: 'leituras (events)', table: db.events, supabaseTable: 'inventory_events' },
    { name: 'sessões (sessions)', table: db.sessions, supabaseTable: 'inventory_sessions' },
    { name: 'salas (rooms)', table: db.rooms, supabaseTable: 'rooms' },
    { name: 'manutenções (maintenances)', table: db.maintenances, supabaseTable: 'maintenances' },
    { name: 'avisos de movimento (movementNotices)', table: db.movementNotices, supabaseTable: 'movement_notices' },
    { name: 'solicitações de compra (purchaseRequests)', table: db.purchaseRequests, supabaseTable: 'purchase_requests' },
    { name: 'doações (donations)', table: db.donations, supabaseTable: 'donations' },
    { name: 'solicitações de transferência (transferRequests)', table: db.transferRequests, supabaseTable: 'transfer_requests' },
    { name: 'configurações (settings)', table: db.settings, supabaseTable: 'app_settings' },
  ];

  const results: Record<string, number> = {};
  const CHUNK_SIZE = 500;
  const now = nowIso();

  for (const ent of entities) {
    onProgress?.(`Lendo ${ent.name} locais...`);
    const records = await ent.table.toArray();
    console.log('[SYNC] Tabela', ent.supabaseTable, 'registros locais:', records.length);
    results[ent.supabaseTable] = records.length;
    onProgress?.(`Contagem ${ent.name}: ${records.length} registros encontrados.`);

    if (records.length === 0) {
      continue;
    }

    let sent = 0;
    for (let i = 0; i < records.length; i += CHUNK_SIZE) {
      const chunk = records.slice(i, i + CHUNK_SIZE);
      const mappedChunk = chunk.map((record: any) => {
        const payload = toSnakeCase(record);
        if (!payload.updated_at) {
          payload.updated_at = now;
        }
        return payload;
      });

      console.log('[SYNC] Enviando lote', ent.supabaseTable, chunk.length);
      const { error, status } = await client.from(ent.supabaseTable).upsert(mappedChunk, { onConflict: 'id' });
      console.log('[SYNC] Resposta', ent.supabaseTable, { error, status });
      if (error) {
        console.error('[SYNC] ERRO REAL:', ent.supabaseTable, error);
        console.error(`[Supabase Error] Tabela ${ent.supabaseTable}:`, {
          message: error.message,
          details: error.details,
          hint: error.hint,
          code: error.code,
        });
        const errObj = new Error(`Erro ao enviar lote de ${ent.name} (${ent.supabaseTable}): ${error.message || ''} | Detalhes: ${error.details || ''} | Hint: ${error.hint || ''}`);
        throw errObj;
      }
      sent += chunk.length;
    }
  }

  await setLastSyncTimestamp(now);
  onProgress?.('Carga inicial concluída com sucesso!');
  return results;
}

function getSupabaseTableName(entity: string): string {
  const map: Record<string, string> = {
    assets: 'assets',
    events: 'inventory_events',
    sessions: 'inventory_sessions',
    rooms: 'rooms',
    maintenances: 'maintenances',
    movementNotices: 'movement_notices',
    purchaseRequests: 'purchase_requests',
    donations: 'donations',
    transferRequests: 'transfer_requests',
    settings: 'app_settings',
  };
  return map[entity] || entity;
}
