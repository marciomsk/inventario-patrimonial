import { db } from '../../db/database';
import { ensureDeviceId, setSetting } from '../../db/settingsRepository';
import type { Table } from 'dexie';
import type {
  Asset,
  ImportBatch,
  InventoryEvent,
  InventorySession,
  Maintenance,
  MovementNotice,
  PurchaseRequest,
  Room,
  SettingRow,
  TransferRequest,
} from '../../domain/types';

export interface JsonBackupPreview {
  valid: boolean;
  errorMessage?: string;
  formato?: string;
  schemaVersion?: number;
  appVersion?: string;
  exportedAt?: string | null;
  counts: {
    assets: number;
    events: number;
    sessions: number;
    rooms: number;
    maintenances: number;
    movementNotices: number;
    purchaseRequests: number;
    transferRequests: number;
    importBatches: number;
    settings: number;
    totalRecords: number;
  };
  rawBackup?: FullBackupObject;
}

export interface FullBackupObject {
  formato?: string;
  schemaVersion?: number;
  appVersion?: string;
  exportedAt?: string | null;
  counts?: Record<string, number>;
  data?: {
    assets?: Asset[];
    events?: InventoryEvent[];
    sessions?: InventorySession[];
    rooms?: Room[];
    maintenances?: Maintenance[];
    movementNotices?: MovementNotice[];
    purchaseRequests?: PurchaseRequest[];
    transferRequests?: TransferRequest[];
    importBatches?: ImportBatch[];
    settings?: SettingRow[];
    scans?: InventoryEvent[];
    inventoryEvents?: InventoryEvent[];
    movements?: MovementNotice[];
    [key: string]: unknown;
  };
  // Fallback if data is flat or top-level arrays exist
  assets?: Asset[];
  events?: InventoryEvent[];
  sessions?: InventorySession[];
  rooms?: Room[];
  maintenances?: Maintenance[];
  movementNotices?: MovementNotice[];
  purchaseRequests?: PurchaseRequest[];
  transferRequests?: TransferRequest[];
  importBatches?: ImportBatch[];
  settings?: SettingRow[];
  scans?: InventoryEvent[];
  inventoryEvents?: InventoryEvent[];
  movements?: MovementNotice[];
}

export function parseJsonBackupString(jsonText: string): JsonBackupPreview {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch (err) {
    return {
      valid: false,
      errorMessage: err instanceof Error ? `Arquivo JSON inválido: ${err.message}` : 'Arquivo JSON inválido ou corrompido.',
      counts: {
        assets: 0,
        events: 0,
        sessions: 0,
        rooms: 0,
        maintenances: 0,
        movementNotices: 0,
        purchaseRequests: 0,
        transferRequests: 0,
        importBatches: 0,
        settings: 0,
        totalRecords: 0,
      },
    };
  }

  if (!parsed || typeof parsed !== 'object') {
    return {
      valid: false,
      errorMessage: 'O conteúdo do arquivo JSON não é um objeto válido.',
      counts: {
        assets: 0,
        events: 0,
        sessions: 0,
        rooms: 0,
        maintenances: 0,
        movementNotices: 0,
        purchaseRequests: 0,
        transferRequests: 0,
        importBatches: 0,
        settings: 0,
        totalRecords: 0,
      },
    };
  }

  const obj = parsed as FullBackupObject;
  const container = obj.data && typeof obj.data === 'object' ? obj.data : obj;

  const assets = Array.isArray(container.assets) ? container.assets : [];
  // Support both 'events' and legacy 'scans' or 'inventoryEvents'
  const events = Array.isArray(container.events)
    ? container.events
    : Array.isArray(container.scans)
    ? (container.scans as InventoryEvent[])
    : Array.isArray(container.inventoryEvents)
    ? (container.inventoryEvents as InventoryEvent[])
    : [];

  const sessions = Array.isArray(container.sessions) ? container.sessions : [];
  const rooms = Array.isArray(container.rooms) ? container.rooms : [];
  const maintenances = Array.isArray(container.maintenances) ? container.maintenances : [];
  const movementNotices = Array.isArray(container.movementNotices)
    ? container.movementNotices
    : Array.isArray(container.movements)
    ? (container.movements as MovementNotice[])
    : [];
  const purchaseRequests = Array.isArray(container.purchaseRequests)
    ? container.purchaseRequests
    : [];
  const transferRequests = Array.isArray(container.transferRequests)
    ? container.transferRequests
    : [];
  const importBatches = Array.isArray(container.importBatches) ? container.importBatches : [];
  const settings = Array.isArray(container.settings) ? container.settings : [];

  const totalRecords =
    assets.length +
    events.length +
    sessions.length +
    rooms.length +
    maintenances.length +
    movementNotices.length +
    purchaseRequests.length +
    transferRequests.length +
    importBatches.length +
    settings.length;

  if (totalRecords === 0) {
    return {
      valid: false,
      errorMessage: 'O arquivo JSON não contém registros em nenhuma das tabelas esperadas.',
      counts: {
        assets: 0,
        events: 0,
        sessions: 0,
        rooms: 0,
        maintenances: 0,
        movementNotices: 0,
        purchaseRequests: 0,
        transferRequests: 0,
        importBatches: 0,
        settings: 0,
        totalRecords: 0,
      },
    };
  }

  return {
    valid: true,
    formato: obj.formato,
    schemaVersion: obj.schemaVersion,
    appVersion: obj.appVersion,
    exportedAt: obj.exportedAt ?? null,
    counts: {
      assets: assets.length,
      events: events.length,
      sessions: sessions.length,
      rooms: rooms.length,
      maintenances: maintenances.length,
      movementNotices: movementNotices.length,
      purchaseRequests: purchaseRequests.length,
      transferRequests: transferRequests.length,
      importBatches: importBatches.length,
      settings: settings.length,
      totalRecords,
    },
    rawBackup: {
      ...obj,
      data: {
        assets,
        events,
        sessions,
        rooms,
        maintenances,
        movementNotices,
        purchaseRequests,
        transferRequests,
        importBatches,
        settings,
      },
    },
  };
}

export type RestoreMode = 'replace' | 'merge';

export interface RestoreProgressCallback {
  (progress: { step: string; current: number; total: number; percentage: number }): void;
}

const CHUNK_SIZE = 1000;

async function chunkBulkPut<T>(table: Table<T, string>, items: T[]): Promise<void> {
  for (let i = 0; i < items.length; i += CHUNK_SIZE) {
    const chunk = items.slice(i, i + CHUNK_SIZE);
    if (chunk.length > 0) {
      await table.bulkPut(chunk);
    }
  }
}

export async function restoreJsonBackup(
  backupObj: FullBackupObject,
  mode: RestoreMode,
  onProgress?: RestoreProgressCallback,
): Promise<{ success: boolean; message: string }> {
  const container = backupObj.data && typeof backupObj.data === 'object' ? backupObj.data : backupObj;

  const assets = (container.assets as Asset[]) || [];
  const events =
    (container.events as InventoryEvent[]) ||
    (container.scans as InventoryEvent[]) ||
    (container.inventoryEvents as InventoryEvent[]) ||
    [];
  const sessions = (container.sessions as InventorySession[]) || [];
  const rooms = (container.rooms as Room[]) || [];
  const maintenances = (container.maintenances as Maintenance[]) || [];
  const movementNotices =
    (container.movementNotices as MovementNotice[]) ||
    (container.movements as MovementNotice[]) ||
    [];
  const purchaseRequests = (container.purchaseRequests as PurchaseRequest[]) || [];
  const transferRequests = (container.transferRequests as TransferRequest[]) || [];
  const importBatches = (container.importBatches as ImportBatch[]) || [];
  const settings = (container.settings as SettingRow[]) || [];

  const tablesToHandle = [
    { name: 'assets', table: db.assets, items: assets },
    { name: 'events', table: db.events, items: events },
    { name: 'sessions', table: db.sessions, items: sessions },
    { name: 'rooms', table: db.rooms, items: rooms },
    { name: 'maintenances', table: db.maintenances, items: maintenances },
    { name: 'movementNotices', table: db.movementNotices, items: movementNotices },
    { name: 'purchaseRequests', table: db.purchaseRequests, items: purchaseRequests },
    { name: 'transferRequests', table: db.transferRequests, items: transferRequests },
    { name: 'importBatches', table: db.importBatches, items: importBatches },
    { name: 'settings', table: db.settings, items: settings },
    { name: 'syncQueue', table: db.syncQueue, items: [] },
  ];

  const totalItemsCount = tablesToHandle.reduce((acc, t) => acc + t.items.length, 0);
  let processedCount = 0;

  try {
    await db.transaction(
      'rw',
      [
        db.assets,
        db.events,
        db.sessions,
        db.rooms,
        db.maintenances,
        db.movementNotices,
        db.purchaseRequests,
        db.transferRequests,
        db.importBatches,
        db.settings,
        db.syncQueue,
      ],
      async () => {
        if (mode === 'replace') {
          onProgress?.({
            step: 'Limpando base atual...',
            current: 0,
            total: totalItemsCount || 1,
            percentage: 0,
          });

          await Promise.all([
            db.assets.clear(),
            db.events.clear(),
            db.sessions.clear(),
            db.rooms.clear(),
            db.maintenances.clear(),
            db.movementNotices.clear(),
            db.purchaseRequests.clear(),
            db.transferRequests.clear(),
            db.importBatches.clear(),
            db.settings.clear(),
            db.syncQueue.clear(),
          ]);
        }

        for (const tInfo of tablesToHandle) {
          if (tInfo.items.length === 0) continue;

          onProgress?.({
            step: `Restaurando tabela ${tInfo.name} (${tInfo.items.length} registros)...`,
            current: processedCount,
            total: totalItemsCount || 1,
            percentage: Math.round((processedCount / (totalItemsCount || 1)) * 100),
          });

          await chunkBulkPut<unknown>(tInfo.table as Table<unknown, string>, tInfo.items as unknown[]);
          processedCount += tInfo.items.length;
        }

        onProgress?.({
          step: 'Finalizando restauração...',
          current: totalItemsCount,
          total: totalItemsCount || 1,
          percentage: 100,
        });
      },
    );

    await ensureDeviceId();
    if (backupObj.exportedAt) {
      await setSetting('lastBackupAt', backupObj.exportedAt);
    }

    return {
      success: true,
      message: `Backup restaurado com sucesso no modo ${mode === 'replace' ? 'Substituir' : 'Mesclar'}. Total de ${totalItemsCount} registros processados.`,
    };
  } catch (err) {
    return {
      success: false,
      message: err instanceof Error ? `Erro ao gravar no banco Dexie: ${err.message}` : 'Erro desconhecido ao restaurar backup.',
    };
  }
}
