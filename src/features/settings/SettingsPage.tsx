import { useState, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { PageHeader } from '../../components/PageHeader';
import { Badge, Card, CardHeader, EmptyState } from '../../components/Card';
import { Button } from '../../components/Button';
import { Modal } from '../../components/Modal';
import { useApp } from '../../app/AppContext';
import { useToast } from '../../app/ToastContext';
import { useInventoryData } from '../../hooks/useInventoryData';
import { formatDateTime, formatNumber } from '../../domain/format';
import { ensureRoom } from '../../db/roomRepository';
import {
  closeActiveSession,
  listSessions,
  saveScannerSettings,
  setSetting,
  startSession,
} from '../../db/settingsRepository';
import { clearAllData, downloadBackup } from '../../services/backup';
import {
  synchronizeWithSupabase,
  uploadInitialDatasetToSupabase,
  getLastSyncTimestamp,
  getPendingSyncCount,
} from '../../services/syncService';
import { isSupabaseConfigured } from '../../services/supabaseClient';
import type { Room, ScannerSettings } from '../../domain/types';

export function SettingsPage() {
  const { settings, session, online } = useApp();
  const { assets, roomList } = useInventoryData();
  const { push } = useToast();
  const sessions = useLiveQuery(() => listSessions(), []);
  const pendingCount = useLiveQuery(() => getPendingSyncCount(), []) ?? 0;
  const lastSync = useLiveQuery(() => getLastSyncTimestamp(), []) ?? null;

  const [newSessionName, setNewSessionName] = useState('');
  const [startOpen, setStartOpen] = useState(false);
  const [clearOpen, setClearOpen] = useState(false);
  const [clearConfirm, setClearConfirm] = useState('');
  const [syncing, setSyncing] = useState(false);
  const [initialUploadOpen, setInitialUploadOpen] = useState(false);
  const [initialUploading, setInitialUploading] = useState(false);
  const [initialUploadProgress, setInitialUploadProgress] = useState('');

  const supabaseActive = isSupabaseConfigured();

  if (!settings) {
    return (
      <div className="page">
        <PageHeader title="Configurações" subtitle="Carregando configurações locais..." />
        <div className="skeleton skeleton--panel" />
      </div>
    );
  }

  const handleSync = async () => {
    setSyncing(true);
    try {
      const res = await synchronizeWithSupabase();
      if (res.success) {
        push(res.message, 'success');
      } else {
        push(res.message, 'error');
      }
    } catch (err: any) {
      push(err?.message || 'Erro ao sincronizar com Supabase', 'error');
    } finally {
      setSyncing(false);
    }
  };

  const handleInitialUpload = async () => {
    if (!supabaseActive) {
      push('Cliente Supabase não inicializado. Verifique VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY na Vercel.', 'error');
      return;
    }
    setInitialUploading(true);
    setInitialUploadProgress('Iniciando carga inicial...');
    try {
      await uploadInitialDatasetToSupabase((msg) => {
        setInitialUploadProgress(msg);
      });
      push('Carga inicial enviada com sucesso para o Supabase!', 'success');
      setInitialUploadOpen(false);
    } catch (err: any) {
      push(err?.message || 'Erro na carga inicial para o Supabase', 'error');
    } finally {
      setInitialUploading(false);
      setInitialUploadProgress('');
    }
  };

  return (
    <div className="page">
      <PageHeader
        eyebrow="Aplicativo"
        title="Configurações"
        subtitle="Sala atual, leitor, sincronização Supabase e dados locais."
      />

      <div className="settings-grid">
        {/* Cartão de Sincronização Supabase */}
        <Card>
          <CardHeader
            title="Sincronização Supabase (Offline-First)"
            subtitle={supabaseActive ? 'Configurado' : 'Modo local (Supabase não configurado)'}
            icon="refresh"
          />
          <div className="form-stack">
            <dl className="kv kv--compact">
              <div>
                <dt>Status da Conexão</dt>
                <dd>
                  <Badge tone={online ? 'success' : 'neutral'}>
                    {online ? 'Online' : 'Offline'}
                  </Badge>
                </dd>
              </div>
              <div>
                <dt>Supabase URL</dt>
                <dd className="mono">
                  {supabaseActive ? 'Configurado via .env' : 'Não definido (VITE_SUPABASE_URL)'}
                </dd>
              </div>
              <div>
                <dt>Itens pendentes de sync</dt>
                <dd>
                  <Badge tone={pendingCount > 0 ? 'warning' : 'success'}>
                    {pendingCount} {pendingCount === 1 ? 'item pendente' : 'itens pendentes'}
                  </Badge>
                </dd>
              </div>
              <div>
                <dt>Última sincronização</dt>
                <dd>{lastSync ? formatDateTime(lastSync) : 'Nunca'}</dd>
              </div>
            </dl>

            <Button
              variant="primary"
              icon="refresh"
              disabled={syncing || !supabaseActive}
              onClick={handleSync}
            >
              {syncing ? 'Sincronizando...' : 'Sincronizar agora'}
            </Button>

            <Button
              variant="secondary"
              icon="upload"
              disabled={initialUploading}
              onClick={() => {
                if (!supabaseActive) {
                  push('Cliente Supabase não inicializado. Verifique VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY na Vercel.', 'error');
                  return;
                }
                setInitialUploadOpen(true);
              }}
            >
              Enviar banco local (Carga inicial)
            </Button>

            {!supabaseActive && (
              <p className="card__note" style={{ color: 'var(--text-warning, #b45309)' }}>
                Para ativar a sincronização em nuvem, configure as variáveis <code>VITE_SUPABASE_URL</code> e <code>VITE_SUPABASE_ANON_KEY</code> no arquivo <code>.env</code>.
              </p>
            )}
          </div>
        </Card>

        <SalaSettingsCard initial={settings.salaAtual} rooms={roomList} />

        <ScannerSettingsCard initial={settings.scanner} />

        <Card>
          <CardHeader title="Sessão de inventário" subtitle="Apenas uma sessão ativa" icon="clipboard" />
          {session ? (
            <div className="form-stack">
              <dl className="kv kv--compact">
                <div>
                  <dt>Nome</dt>
                  <dd>{session.nome}</dd>
                </div>
                <div>
                  <dt>Início</dt>
                  <dd>{formatDateTime(session.createdAt)}</dd>
                </div>
                {session.legacyFirstReadAt ? (
                  <div>
                    <dt>Leitura mais antiga</dt>
                    <dd>{formatDateTime(session.legacyFirstReadAt)}</dd>
                  </div>
                ) : null}
                <div>
                  <dt>Origem</dt>
                  <dd>{session.source}</dd>
                </div>
              </dl>
              <Button variant="secondary" icon="play" onClick={() => setStartOpen(true)}>
                Iniciar nova sessão
              </Button>
              <Button
                variant="danger"
                icon="x"
                onClick={async () => {
                  await closeActiveSession();
                  push('Sessão encerrada. O histórico permanece consultável.', 'success');
                }}
              >
                Encerrar sessão ativa
              </Button>
              <p className="card__note">
                Encerrar não apaga leituras. A nova sessão começa com todos os bens pendentes, mas o
                histórico anterior continua disponível.
              </p>
            </div>
          ) : (
            <EmptyState
              icon="play"
              title="Nenhuma sessão ativa"
              description="Inicie uma sessão para começar a conferir."
              action={
                <Button variant="primary" icon="play" onClick={() => setStartOpen(true)}>
                  Iniciar sessão
                </Button>
              }
            />
          )}
        </Card>

        <Card>
          <CardHeader title="Histórico de sessões" icon="history" />
          {!sessions || sessions.length === 0 ? (
            <EmptyState icon="history" title="Nenhuma sessão registrada" />
          ) : (
            <ul className="session-list">
              {sessions.map((item) => (
                <li key={item.id}>
                  <div>
                    <strong>{item.nome}</strong>
                    <span>
                      {formatDateTime(item.startedAt)}
                      {item.endedAt ? ` → ${formatDateTime(item.endedAt)}` : ''}
                    </span>
                  </div>
                  <Badge tone={item.status === 'ativa' ? 'success' : 'neutral'}>
                    {item.status}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader title="Dispositivo" subtitle="Identificação local" icon="tag" />
          <dl className="kv">
            <div>
              <dt>ID do dispositivo</dt>
              <dd className="mono">{settings?.deviceId || 'Gerando...'}</dd>
            </div>
            <div>
              <dt>Versão do app</dt>
              <dd>0.1.0</dd>
            </div>
            <div>
              <dt>Armazenamento</dt>
              <dd>{formatNumber(assets.length)} bens no IndexedDB</dd>
            </div>
            <div>
              <dt>Modo offline</dt>
              <dd>
                <Badge tone="success">Ativo</Badge>
              </dd>
            </div>
          </dl>
        </Card>

        <Card className="card--danger">
          <CardHeader title="Dados locais" subtitle="Backup e limpeza" icon="trash" />
          <div className="form-stack">
            <Button
              icon="download"
              onClick={async () => {
                const filename = await downloadBackup();
                push(`Backup ${filename} gerado.`, 'success');
              }}
            >
              Baixar backup completo
            </Button>
            <Button variant="danger" icon="trash" onClick={() => setClearOpen(true)}>
              Limpar dados deste dispositivo
            </Button>
            <p className="card__note">
              A limpeza exige confirmação textual. A planilha original e o Senior nunca são
              alterados.
            </p>
          </div>
        </Card>
      </div>

      <Modal
        open={startOpen}
        onClose={() => setStartOpen(false)}
        title="Iniciar nova sessão"
        footer={
          <>
            <Button variant="secondary" onClick={() => setStartOpen(false)}>
              Cancelar
            </Button>
            <Button
              variant="primary"
              icon="play"
              onClick={async () => {
                await startSession(newSessionName || `Inventário ${new Date().toLocaleDateString('pt-BR')}`);
                setNewSessionName('');
                setStartOpen(false);
                push('Nova sessão iniciada.', 'success');
              }}
            >
              Iniciar
            </Button>
          </>
        }
      >
        <div className="form-stack">
          <p>
            A sessão ativa atual será encerrada. As leituras existentes permanecem no histórico, mas
            os status correntes passam a considerar apenas a nova sessão.
          </p>
          <label className="field">
            <span>Nome da sessão</span>
            <input
              value={newSessionName}
              onChange={(event) => setNewSessionName(event.target.value)}
              placeholder="Ex.: Inventário novembro 2026"
            />
          </label>
        </div>
      </Modal>

      <Modal
        open={clearOpen}
        onClose={() => {
          setClearOpen(false);
          setClearConfirm('');
        }}
        title="Limpar dados deste dispositivo"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setClearOpen(false);
                setClearConfirm('');
              }}
            >
              Cancelar
            </Button>
            <Button
              variant="danger"
              icon="trash"
              disabled={clearConfirm.trim().toLocaleUpperCase('pt-BR') !== 'APAGAR'}
              onClick={async () => {
                await clearAllData();
                setClearOpen(false);
                setClearConfirm('');
                push('Dados locais apagados.', 'success');
              }}
            >
              Apagar tudo
            </Button>
          </>
        }
      >
        <div className="form-stack">
          <p>
            Serão apagados bens, leituras, sessões, solicitações e configurações. Gere um backup
            antes de continuar.
          </p>
          <Button
            icon="download"
            onClick={async () => {
              const filename = await downloadBackup();
              push(`Backup ${filename} gerado.`, 'success');
            }}
          >
            Baixar backup agora
          </Button>
          <label className="field">
            <span>Digite APAGAR para confirmar</span>
            <input value={clearConfirm} onChange={(event) => setClearConfirm(event.target.value)} />
          </label>
        </div>
      </Modal>

      <Modal
        open={initialUploadOpen}
        onClose={() => {
          if (!initialUploading) setInitialUploadOpen(false);
        }}
        title="Carga Inicial para o Supabase"
        footer={
          <>
            <Button
              variant="secondary"
              disabled={initialUploading}
              onClick={() => setInitialUploadOpen(false)}
            >
              Cancelar
            </Button>
            <Button
              variant="primary"
              icon="upload"
              disabled={initialUploading}
              onClick={handleInitialUpload}
            >
              {initialUploading ? 'Enviando...' : 'Confirmar e Enviar'}
            </Button>
          </>
        }
      >
        <div className="form-stack">
          <p>
            Esta operação enviará todos os dados locais existentes no IndexedDB (bens, leituras, sessões, salas, etc.) em lotes para o Supabase, ignorando a fila de sincronização padrão.
          </p>
          {initialUploading && (
            <div style={{ padding: '12px', background: 'var(--accent-bg, #eff6ff)', borderRadius: '6px', textAlign: 'center' }}>
              <strong>{initialUploadProgress || 'Processando envio...'}</strong>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}

function SalaSettingsCard({ initial, rooms }: { initial: string; rooms: Room[] }) {
  const { push } = useToast();
  const [query, setQuery] = useState(initial);
  const [selectedRoomId, setSelectedRoomId] = useState<string>('');
  const [saving, setSaving] = useState(false);

  const normalizedQuery = useMemo(() => {
    return query
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }, [query]);

  const filteredRooms = useMemo(() => {
    if (!normalizedQuery.trim()) return rooms;
    return rooms.filter((room) => {
      const codigoNorm = (room.codigo ?? '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      const labelNorm = (room.label ?? '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      const nomeNorm = (room.nome ?? '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      return (
        codigoNorm.includes(normalizedQuery) ||
        labelNorm.includes(normalizedQuery) ||
        nomeNorm.includes(normalizedQuery)
      );
    });
  }, [rooms, normalizedQuery]);

  const exactMatch = rooms.find((r) => r.label.toLowerCase() === query.trim().toLowerCase());

  return (
    <Card>
      <CardHeader title="Sala atual" subtitle="Usada em cada leitura" icon="mapPin" />
      <div className="form-stack">
        <label className="field">
          <span>Buscar sala por código ou nome</span>
          <input
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setSelectedRoomId('');
            }}
            placeholder="Digite para filtrar (ex.: piscinas ou 0415)..."
          />
        </label>

        {query.trim() && !exactMatch && filteredRooms.length > 0 && (
          <div className="room-autocomplete-list" style={{ maxHeight: '180px', overflowY: 'auto', border: '1px solid var(--border-color, #e2e8f0)', borderRadius: '6px', background: 'var(--card-bg, #fff)' }}>
            {filteredRooms.map((room: Room) => (
              <div
                key={room.id}
                onClick={() => {
                  setQuery(room.label);
                  setSelectedRoomId(room.id);
                }}
                style={{
                  padding: '8px 12px',
                  cursor: 'pointer',
                  borderBottom: '1px solid var(--border-color, #f1f5f9)',
                  fontSize: '0.9rem',
                  background: selectedRoomId === room.id ? 'var(--accent-bg, #eff6ff)' : 'transparent',
                }}
              >
                <strong>{room.codigo ? `${room.codigo} - ` : ''}{room.nome}</strong>
                {room.codigo && <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted, #64748b)' }}>{room.label}</span>}
              </div>
            ))}
          </div>
        )}

        {query.trim() && !exactMatch && (
          <Button
            variant="secondary"
            icon="plus"
            onClick={async () => {
              setSaving(true);
              try {
                const text = query.trim();
                const room = await ensureRoom(text);
                await setSetting('salaAtual', room.label);
                setQuery(room.label);
                setSelectedRoomId(room.id);
                push(`Nova sala "${room.label}" criada e definida como atual.`, 'success');
              } catch (error) {
                push(error instanceof Error ? error.message : 'Falha ao criar nova sala.', 'error');
              } finally {
                setSaving(false);
              }
            }}
          >
            + Criar nova sala com este nome
          </Button>
        )}

        <Button
          variant="primary"
          icon="save"
          disabled={saving || !query.trim()}
          onClick={async () => {
            setSaving(true);
            try {
              const text = query.trim();
              if (!text) {
                await setSetting('salaAtual', '');
                push('Sala atual removida.', 'success');
                return;
              }
              const room = await ensureRoom(text);
              await setSetting('salaAtual', room.label);
              setQuery(room.label);
              setSelectedRoomId(room.id);
              push('Sala atual salva.', 'success');
            } catch (error) {
              push(error instanceof Error ? error.message : 'Falha ao salvar sala atual.', 'error');
            } finally {
              setSaving(false);
            }
          }}
        >
          Salvar sala atual
        </Button>
      </div>
    </Card>
  );
}

function ScannerSettingsCard({ initial }: { initial: ScannerSettings }) {
  const { push } = useToast();
  const [sufixo, setSufixo] = useState(initial.sufixo);
  const [focoAutomatico, setFocoAutomatico] = useState(initial.focoAutomatico);
  const [saving, setSaving] = useState(false);

  return (
    <Card>
      <CardHeader title="Leitor Netum / Scanner" subtitle="Comportamento do teclado HID" icon="scan" />
      <div className="form-stack">
        <label className="field">
          <span>Sufixo de término</span>
          <select
            value={sufixo}
            onChange={(event) => setSufixo(event.target.value as 'Enter' | 'Tab')}
          >
            <option value="Enter">Enter (padrão)</option>
            <option value="Tab">Tab</option>
          </select>
        </label>
        <label className="checkbox">
          <input
            type="checkbox"
            checked={focoAutomatico}
            onChange={(event) => setFocoAutomatico(event.target.checked)}
          />
          <span>Garantir foco automático no campo de leitura</span>
        </label>
        <Button
          variant="secondary"
          icon="save"
          disabled={saving}
          onClick={async () => {
            setSaving(true);
            try {
              await saveScannerSettings({ sufixo, debounceMs: initial.debounceMs ?? 50, janelaRepeticaoMs: initial.janelaRepeticaoMs ?? 3000, som: initial.som ?? true, focoAutomatico });
              push('Configurações do leitor salvas.', 'success');
            } catch (error) {
              push(error instanceof Error ? error.message : 'Falha ao salvar leitor.', 'error');
            } finally {
              setSaving(false);
            }
          }}
        >
          Salvar leitor
        </Button>
      </div>
    </Card>
  );
}
