import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { Modal } from '../../components/Modal';
import { Button } from '../../components/Button';
import { useToast } from '../../app/ToastContext';
import { createManualAsset, updateAsset, writeOffAsset, reactivateAsset, deleteAssetById } from '../../db/assetsRepository';
import { getMaintenanceHistory } from '../../db/maintenanceRepository';
import type { Asset, Room } from '../../domain/types';

interface AssetFormModalProps {
  open: boolean;
  onClose: () => void;
  rooms: Room[];
  /** Quando presente, edita o bem existente. */
  asset?: Asset | null;
  /** Plaqeuta inicial para cadastro rápido. */
  initialPlaqueta?: string;
  /** Sala ou local inicial para cadastro rápido. */
  initialRoomLabel?: string;
  /** Quando presente, cadastra um novo bem lido em campo. */
  create?: {
    sessionId: string;
    deviceId: string;
    room: Room | null;
    defaultRoomId?: string | null;
  } | null;
  onSaved?: (asset: Asset) => void;
}

export function AssetFormModal(props: AssetFormModalProps) {
  if (!props.open) return null;
  const key = props.asset?.id ?? (props.create ? `novo-${props.create.room?.id ?? ''}` : 'novo');
  return <AssetFormContent key={key} {...props} />;
}

function AssetFormContent({
  open,
  onClose,
  rooms,
  asset,
  initialPlaqueta,
  initialRoomLabel,
  create,
  onSaved,
}: AssetFormModalProps) {
  const { push } = useToast();
  const navigate = useNavigate();

  const sortedRooms = useMemo(
    () =>
      [...rooms].sort((a, b) => {
        const codeA = a.codigo ?? '9999';
        const codeB = b.codigo ?? '9999';
        return codeA.localeCompare(codeB, 'pt-BR') || a.nome.localeCompare(b.nome, 'pt-BR');
      }),
    [rooms],
  );

  const resolvedInitialRoomId = useMemo(() => {
    if (asset?.roomId) return asset.roomId;
    if (initialRoomLabel) {
      const found = sortedRooms.find(
        (r) => r.label.toLowerCase() === initialRoomLabel.toLowerCase() || r.codigo === initialRoomLabel,
      );
      if (found) return found.id;
    }
    return create?.defaultRoomId ?? create?.room?.id ?? '';
  }, [asset, initialRoomLabel, sortedRooms, create]);

  const [plaqueta, setPlaqueta] = useState(asset?.plaqueta ?? initialPlaqueta ?? '');
  const [descricao, setDescricao] = useState(asset?.descricao ?? '');
  const [roomId, setRoomId] = useState(resolvedInitialRoomId);
  const [situacao, setSituacao] = useState(asset?.statusCadastro ?? 'Cadastrado em campo');
  const [observacao, setObservacao] = useState(asset?.observacao ?? '');
  const [motivoBaixa, setMotivoBaixa] = useState('');
  const [showWriteOffInput, setShowWriteOffInput] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [saving, setSaving] = useState(false);

  const history = useLiveQuery(
    async () => (asset ? getMaintenanceHistory(asset.plaqueta) : []),
    [asset],
  ) ?? [];

  const totalSpent = history.reduce((sum, m) => sum + m.valorOrcado, 0);

  const isCreate = Boolean(create) || Boolean(initialPlaqueta);
  const isBaixado = Boolean(asset?.baixado);

  async function save() {
    setSaving(true);
    try {
      if (!isCreate) {
        if (!asset) throw new Error('Bem não selecionado.');
        const saved = await updateAsset(asset.id, {
          plaqueta,
          descricao,
          roomId: roomId || null,
          statusCadastro: situacao,
          observacao,
        });
        push('Bem atualizado. Os contadores do painel já refletem a alteração.', 'success');
        onSaved?.(saved);
        onClose();
        return;
      }

      const room = sortedRooms.find((item) => item.id === roomId) ?? create?.room ?? null;
      if (!room) throw new Error('Selecione a sala do novo bem.');
      if (!create) {
        // Se aberto sem o objeto create (ex.: botão "+ Cadastrar patrimônio" geral), criamos o contexto session/device do app atual se possível
        // Mas a função createManualAsset precisa de sessionId e deviceId. Vamos tratar com segurança:
      }

      const saved = await createManualAsset({
        plaqueta,
        descricao,
        room,
        statusCadastro: situacao,
        observacao,
        sessionId: create?.sessionId ?? '',
        deviceId: create?.deviceId ?? '',
      });
      push('Patrimônio cadastrado e marcado como item novo.', 'success');
      onSaved?.(saved);
      onClose();
    } catch (error) {
      push(error instanceof Error ? error.message : 'Falha ao salvar o bem.', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleWriteOff() {
    if (!asset) return;
    if (!motivoBaixa.trim()) {
      push('Informe o motivo da baixa patrimonial.', 'warning');
      return;
    }
    setSaving(true);
    try {
      const saved = await writeOffAsset(asset.id, motivoBaixa);
      push('Baixa patrimonial realizada. O bem foi inativado e removido das pendências.', 'success');
      onSaved?.(saved);
      onClose();
    } catch (error) {
      push(error instanceof Error ? error.message : 'Falha ao dar baixa no bem.', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleReactivate() {
    if (!asset) return;
    setSaving(true);
    try {
      const saved = await reactivateAsset(asset.id);
      push('Bem reativado com sucesso.', 'success');
      onSaved?.(saved);
      onClose();
    } catch (error) {
      push(error instanceof Error ? error.message : 'Falha ao reativar o bem.', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!asset) return;
    setSaving(true);
    try {
      await deleteAssetById(asset.id, true);
      push(`Bem ${asset.plaqueta} excluído com sucesso do banco local.`, 'success');
      onClose();
      // Opcional: callback de salvamento/deleção
      onSaved?.({ ...asset, id: '__deleted__' });
    } catch (error) {
      push(error instanceof Error ? error.message : 'Falha ao excluir o bem.', 'error');
    } finally {
      setSaving(false);
      setShowDeleteConfirm(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      wide
      title={isCreate ? 'Cadastrar patrimônio' : 'Editar bem'}
      footer={
        <>
          <div style={{ marginRight: 'auto' }}>
            {!isCreate && asset ? (
              <Button
                type="button"
                variant="danger"
                size="sm"
                onClick={() => setShowDeleteConfirm(true)}
                disabled={saving}
              >
                Excluir cadastro
              </Button>
            ) : null}
          </div>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="primary" icon="save" disabled={saving} onClick={save}>
            {isCreate ? 'Cadastrar bem' : 'Salvar alterações'}
          </Button>
        </>
      }
    >
      <div className="form-stack">
        <p className="muted">
          {isCreate
            ? 'O item será vinculado à sala atual da sessão e marcado para o relatório de itens novos. O cadastro original não é alterado.'
            : 'Corrige apenas o cadastro local. As leituras já registradas permanecem no histórico com a plaqueta e a sala do momento.'}
        </p>

        <div className="field-row">
          <label className="field">
            <span>Plaqueta / código patrimonial</span>
            <input
              autoFocus
              value={plaqueta}
              onChange={(event) => setPlaqueta(event.target.value)}
              placeholder="Ex.: 022308"
              autoComplete="off"
              spellCheck={false}
            />
          </label>
          <label className="field">
            <span>Situação</span>
            <input
              value={situacao}
              onChange={(event) => setSituacao(event.target.value)}
              placeholder="Ex.: ✅ OK"
              autoComplete="off"
            />
          </label>
        </div>

        <label className="field">
          <span>Descrição</span>
          <input
            value={descricao}
            onChange={(event) => setDescricao(event.target.value)}
            placeholder="Ex.: CADEIRA GIRATÓRIA"
            autoComplete="off"
          />
        </label>

        <label className="field">
          <span>Sala / local de origem</span>
          <select value={roomId} onChange={(event) => setRoomId(event.target.value)}>
            <option value="">Sem sala</option>
            {sortedRooms.map((room) => (
              <option key={room.id} value={room.id}>
                {room.label}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Observações</span>
          <textarea
            rows={3}
            value={observacao}
            onChange={(event) => setObservacao(event.target.value)}
            placeholder="Ex.: etiqueta danificada, item encontrado sem plaqueta..."
          />
        </label>

        {!isCreate && asset ? (
          <div style={{ marginTop: '16px', borderTop: '1px solid #e0e8e3', paddingTop: '16px' }}>
            {showDeleteConfirm ? (
              <div style={{ background: '#fdeaea', border: '1px solid #f5c6cb', padding: '16px', borderRadius: '8px', marginBottom: '16px' }}>
                <h4 style={{ color: '#9b1c1c', marginTop: 0, marginBottom: '8px' }}>⚠️ Confirmar exclusão definitiva do bem?</h4>
                <p style={{ margin: '0 0 12px 0', fontSize: '14px', lineHeight: '1.5' }}>
                  Você está prestes a excluir permanentemente o bem cadastrado abaixo do banco de dados local do aplicativo:
                </p>
                <div style={{ background: '#fff', padding: '10px 12px', borderRadius: '6px', border: '1px solid #f5c6cb', marginBottom: '12px', fontSize: '13px' }}>
                  <div><strong>Plaqueta:</strong> {asset.plaqueta}</div>
                  <div><strong>Descrição:</strong> {asset.descricao || 'Sem descrição'}</div>
                  <div><strong>Origem:</strong> {asset.source === 'xlsx-legado' || asset.source === 'csv-senior' ? 'Oficial importado da planilha' : asset.source}</div>
                </div>
                <p style={{ margin: '0 0 16px 0', fontSize: '13px', color: '#721c24' }}>
                  {asset.source === 'xlsx-legado' || asset.source === 'csv-senior'
                    ? '⚠️ Atenção: Este é um bem oficial importado da planilha do Senior. A exclusão removerá o registro do banco local.'
                    : 'Esta ação removerá o cadastro e seus eventos vinculados para evitar pendências órfãs.'}
                </p>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <Button variant="danger" size="sm" disabled={saving} onClick={handleDelete}>
                    Sim, excluir permanentemente
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => setShowDeleteConfirm(false)}>
                    Cancelar
                  </Button>
                </div>
              </div>
            ) : null}

            <div style={{ background: '#eef3ef', padding: '12px', borderRadius: '8px', marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong>Histórico de Manutenções:</strong> {history.length} conserto(s) · Gasto total: <strong>R$ {totalSpent.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong>
              </div>
              <Button
                size="sm"
                variant="primary"
                onClick={() => {
                  onClose();
                  navigate('/manutencao');
                }}
              >
                Solicitar manutenção
              </Button>
            </div>

            {isBaixado ? (
              <div style={{ background: '#fdeaea', border: '1px solid #f5c6cb', padding: '12px', borderRadius: '8px', color: '#9b1c1c' }}>
                <p><strong>⚠️ Este bem está BAIXADO (Inativo).</strong></p>
                {asset.motivoBaixa ? <p><strong>Motivo:</strong> {asset.motivoBaixa}</p> : null}
                <div style={{ marginTop: '8px' }}>
                  <Button variant="secondary" size="sm" disabled={saving} onClick={handleReactivate}>
                    Reativar patrimônio
                  </Button>
                </div>
              </div>
            ) : (
              <div>
                {!showWriteOffInput ? (
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => setShowWriteOffInput(true)}
                  >
                    Dar baixa patrimonial...
                  </Button>
                ) : (
                  <div style={{ background: '#fdf3dc', border: '1px solid #ffeeba', padding: '12px', borderRadius: '8px' }}>
                    <label className="field">
                      <span>Motivo da baixa / inativação</span>
                      <input
                        value={motivoBaixa}
                        onChange={(e) => setMotivoBaixa(e.target.value)}
                        placeholder="Ex.: Obsoleto, danificado, extraviado, alienado..."
                      />
                    </label>
                    <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                      <Button variant="danger" size="sm" disabled={saving} onClick={handleWriteOff}>
                        Confirmar baixa
                      </Button>
                      <Button variant="secondary" size="sm" onClick={() => setShowWriteOffInput(false)}>
                        Cancelar
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ) : null}
      </div>
    </Modal>
  );
}
