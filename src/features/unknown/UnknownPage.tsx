import { useMemo, useState } from 'react';
import { PageHeader } from '../../components/PageHeader';
import { Badge, Card, EmptyState } from '../../components/Card';
import { Button } from '../../components/Button';
import { useApp } from '../../app/AppContext';
import { useToast } from '../../app/ToastContext';
import { useInventoryData } from '../../hooks/useInventoryData';
import { formatDateTime, formatNumber } from '../../domain/format';
import { roomLabel } from '../../domain/plaqueta';
import { exportUnknownCsv } from '../../services/export';
import { AssetFormModal } from '../assets/AssetFormModal';
import type { InventoryEvent } from '../../domain/types';

type Tab = 'nao_cadastrado' | 'duplicado_cadastro';

interface Group {
  key: string;
  plaqueta: string;
  events: InventoryEvent[];
  last: InventoryEvent;
}

export function UnknownPage() {
  const { session, settings } = useApp();
  const { events, summary, loading, roomList, roomForLabel } = useInventoryData();
  const { push } = useToast();
  const [tab, setTab] = useState<Tab>('nao_cadastrado');
  const [registerOpen, setRegisterOpen] = useState(false);
  const [initialPlaqueta, setInitialPlaqueta] = useState<string | undefined>(undefined);
  const [initialRoomLabel, setInitialRoomLabel] = useState<string | undefined>(undefined);

  const deviceId = settings?.deviceId ?? '';
  const salaAtual = settings?.salaAtual ?? '';
  const salaAtualRoom = useMemo(() => roomForLabel(salaAtual), [roomForLabel, salaAtual]);

  const groups = useMemo(() => {
    if (!session) return [] as Group[];
    const map = new Map<string, Group>();
    for (const event of events) {
      if (event.inventorySessionId !== session.id || event.resultado !== tab) continue;
      const current = map.get(event.plaquetaKey);
      if (!current) {
        map.set(event.plaquetaKey, {
          key: event.plaquetaKey,
          plaqueta: event.plaqueta,
          events: [event],
          last: event,
        });
      } else {
        current.events.push(event);
        if (event.dataHora > current.last.dataHora) current.last = event;
      }
    }
    return [...map.values()].sort((a, b) => b.last.dataHora.localeCompare(a.last.dataHora));
  }, [events, session, tab]);

  return (
    <div className="page">
      <PageHeader
        eyebrow={`${formatNumber(summary.naoCadastrados)} plaquetas sem cadastro · ${formatNumber(
          summary.cadastroDuplicado,
        )} com cadastro duplicado`}
        title="Não cadastrados"
        subtitle="Leituras que não puderam ser vinculadas automaticamente a um único bem."
        actions={
          <Button
            icon="download"
            disabled={!session}
            onClick={() => {
              if (!session) return;
              const filename = exportUnknownCsv(events, session.id);
              push(`Arquivo ${filename} gerado.`, 'success');
            }}
          >
            Exportar CSV
          </Button>
        }
      />

      <Card>
        <div className="row-actions" style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div className="tabs" role="tablist" aria-label="Tipos de leitura" style={{ marginBottom: 0 }}>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'nao_cadastrado'}
              className={tab === 'nao_cadastrado' ? 'is-active' : ''}
              onClick={() => setTab('nao_cadastrado')}
            >
              Sem cadastro
              <Badge tone="danger">{formatNumber(summary.naoCadastrados)}</Badge>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'duplicado_cadastro'}
              className={tab === 'duplicado_cadastro' ? 'is-active' : ''}
              onClick={() => setTab('duplicado_cadastro')}
            >
              Cadastro duplicado
              <Badge tone="info">{formatNumber(summary.cadastroDuplicado)}</Badge>
            </button>
          </div>

          <Button
            variant="primary"
            icon="plus"
            disabled={!session}
            onClick={() => {
              setInitialPlaqueta(undefined);
              setInitialRoomLabel(salaAtual);
              setRegisterOpen(true);
            }}
          >
            Cadastrar patrimônio
          </Button>
        </div>

        {loading ? (
          <div className="skeleton skeleton--panel" />
        ) : groups.length === 0 ? (
          <EmptyState
            icon="check"
            title={
              tab === 'nao_cadastrado'
                ? 'Nenhuma plaqueta sem cadastro'
                : 'Nenhuma leitura com cadastro duplicado'
            }
            description={
              tab === 'nao_cadastrado'
                ? 'Leituras de plaquetas que não existem no cadastro aparecem aqui.'
                : 'Leituras de plaquetas com mais de um bem no cadastro ficam aqui até a resolução manual.'
            }
          />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Plaqueta</th>
                  <th>Leituras</th>
                  <th>Última sala</th>
                  <th>Última leitura</th>
                  <th>Observação</th>
                  {tab === 'nao_cadastrado' ? <th>Ações</th> : null}
                </tr>
              </thead>
              <tbody>
                {groups.map((group) => (
                  <tr key={group.key}>
                    <td className="mono">{group.plaqueta}</td>
                    <td>{formatNumber(group.events.length)}</td>
                    <td>{roomLabel(group.last.localBipagem)}</td>
                    <td className="nowrap">{formatDateTime(group.last.dataHora)}</td>
                    <td>{group.last.observacao ?? '—'}</td>
                    {tab === 'nao_cadastrado' ? (
                      <td>
                        <Button
                          size="sm"
                          variant="secondary"
                          icon="plus"
                          onClick={() => {
                            setInitialPlaqueta(group.plaqueta);
                            setInitialRoomLabel(group.last.localBipagem || salaAtual);
                            setRegisterOpen(true);
                          }}
                        >
                          Cadastrar este item
                        </Button>
                      </td>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <p className="card__note">
          Nenhum bem é criado automaticamente a partir de uma leitura. Use a consulta ao Senior
          para decidir o cadastro correto.
        </p>
      </Card>

      <AssetFormModal
        open={registerOpen && session !== null}
        rooms={roomList}
        initialPlaqueta={initialPlaqueta}
        initialRoomLabel={initialRoomLabel}
        create={
          session
            ? {
                sessionId: session.id,
                deviceId,
                room: initialRoomLabel ? roomForLabel(initialRoomLabel) : salaAtualRoom,
                defaultRoomId: initialRoomLabel ? roomForLabel(initialRoomLabel)?.id ?? null : salaAtualRoom?.id ?? null,
              }
            : null
        }
        onClose={() => setRegisterOpen(false)}
        onSaved={() => setRegisterOpen(false)}
      />
    </div>
  );
}
