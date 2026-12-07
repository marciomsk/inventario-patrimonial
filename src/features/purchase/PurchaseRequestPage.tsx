import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { PageHeader } from '../../components/PageHeader';
import { Badge, Card, EmptyState, StatCard } from '../../components/Card';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { Modal } from '../../components/Modal';
import { useToast } from '../../app/ToastContext';
import {
  listPurchaseRequests,
  createPurchaseRequest,
  updatePurchaseRequest,
  deletePurchaseRequest,
  generateNextPurchaseDocumentNumber,
} from '../../db/purchaseRepository';
import { generatePurchaseRequestPdfReport } from '../../services/pdfReport';
import { formatDateTime, formatNumber } from '../../domain/format';
import type { PurchaseRequest, PurchaseRequestItem } from '../../domain/types';

export function PurchaseRequestPage() {
  const { push } = useToast();
  const requests = useLiveQuery(() => listPurchaseRequests(), []) ?? [];

  const [term, setTerm] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<PurchaseRequest | null>(null);

  // Form states
  const [numeroDocumento, setNumeroDocumento] = useState('');
  const [itens, setItens] = useState<Array<{ id: string; descricao: string; quantidade: string; valorUnitario: string }>>([
    { id: '1', descricao: '', quantidade: '1', valorUnitario: '' },
  ]);
  const [localAplicacao, setLocalAplicacao] = useState('');
  const [filial, setFilial] = useState('Filial 1 - Sede Central');
  const [fornecedor, setFornecedor] = useState('');
  const [dataSolicitacao, setDataSolicitacao] = useState(new Date().toISOString().slice(0, 10));
  const [justificativa, setJustificativa] = useState('');
  const [responsavelPedido, setResponsavelPedido] = useState('');
  const [decisao, setDecisao] = useState<'pendente' | 'aprovado' | 'reprovado'>('pendente');

  // Summary stats
  const pendentesCount = requests.filter((r) => r.decisao === 'pendente').length;
  const aprovadosCount = requests.filter((r) => r.decisao === 'aprovado').length;
  const valorTotalGeral = requests
    .filter((r) => r.decisao === 'aprovado')
    .reduce((sum, r) => sum + r.valorTotal, 0);

  const filteredRequests = useMemo(() => {
    const clean = term.trim().toLowerCase();
    if (!clean) return requests;
    return requests.filter(
      (r) =>
        r.numeroDocumento.toLowerCase().includes(clean) ||
        r.fornecedor.toLowerCase().includes(clean) ||
        r.localAplicacao.toLowerCase().includes(clean) ||
        r.responsavelPedido.toLowerCase().includes(clean) ||
        r.itens.some((i) => i.descricao.toLowerCase().includes(clean)),
    );
  }, [requests, term]);

  async function openNew() {
    setEditingItem(null);
    resetForm();
    const nextNum = await generateNextPurchaseDocumentNumber();
    setNumeroDocumento(nextNum);
    setDataSolicitacao(new Date().toISOString().slice(0, 10));
    setModalOpen(true);
  }

  function openEdit(item: PurchaseRequest) {
    setEditingItem(item);
    setNumeroDocumento(item.numeroDocumento);
    setItens(
      item.itens.map((i) => ({
        id: i.id,
        descricao: i.descricao,
        quantidade: String(i.quantidade),
        valorUnitario: i.valorUnitario !== undefined ? String(i.valorUnitario) : '',
      })),
    );
    setLocalAplicacao(item.localAplicacao);
    setFilial(item.filial);
    setFornecedor(item.fornecedor);
    setDataSolicitacao(item.dataSolicitacao);
    setJustificativa(item.justificativa);
    setResponsavelPedido(item.responsavelPedido);
    setDecisao(item.decisao);
    setModalOpen(true);
  }

  function resetForm() {
    setNumeroDocumento('');
    setItens([{ id: '1', descricao: '', quantidade: '1', valorUnitario: '' }]);
    setLocalAplicacao('');
    setFilial('Filial 1 - Sede Central');
    setFornecedor('');
    setDataSolicitacao(new Date().toISOString().slice(0, 10));
    setJustificativa('');
    setResponsavelPedido('');
    setDecisao('pendente');
  }

  function addItemRow() {
    setItens((prev) => [
      ...prev,
      { id: String(Date.now()), descricao: '', quantidade: '1', valorUnitario: '' },
    ]);
  }

  function removeItemRow(index: number) {
    if (itens.length === 1) {
      push('A solicitação deve conter ao menos um item.', 'warning');
      return;
    }
    setItens((prev) => prev.filter((_, idx) => idx !== index));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!numeroDocumento.trim()) {
      push('Informe o número do documento.', 'warning');
      return;
    }
    if (itens.some((i) => !i.descricao.trim())) {
      push('Preencha a identificação de todos os produtos/itens.', 'warning');
      return;
    }

    const formattedItens: PurchaseRequestItem[] = itens.map((i) => ({
      id: i.id,
      descricao: i.descricao.trim(),
      quantidade: parseFloat(i.quantidade) || 1,
      valorUnitario: i.valorUnitario ? parseFloat(i.valorUnitario) : undefined,
    }));

    try {
      if (editingItem) {
        await updatePurchaseRequest(editingItem.id, {
          numeroDocumento: numeroDocumento.trim(),
          itens: formattedItens,
          localAplicacao: localAplicacao.trim() || 'Geral',
          filial: filial.trim() || 'Filial 1 - Sede Central',
          fornecedor: fornecedor.trim() || 'Fornecedor Diversos',
          dataSolicitacao,
          justificativa: justificativa.trim(),
          responsavelPedido: responsavelPedido.trim() || 'Responsável',
          decisao,
        });
        push('Solicitação de compra atualizada com sucesso.', 'success');
      } else {
        await createPurchaseRequest({
          numeroDocumento: numeroDocumento.trim(),
          itens: formattedItens,
          localAplicacao: localAplicacao.trim() || 'Geral',
          filial: filial.trim() || 'Filial 1 - Sede Central',
          fornecedor: fornecedor.trim() || 'Fornecedor Diversos',
          dataSolicitacao,
          justificativa: justificativa.trim(),
          responsavelPedido: responsavelPedido.trim() || 'Responsável',
          decisao,
        });
        push('Solicitação de compra criada com sucesso.', 'success');
      }
      setModalOpen(false);
      setEditingItem(null);
      resetForm();
    } catch (err) {
      push(err instanceof Error ? err.message : 'Falha ao salvar solicitação de compra.', 'error');
    }
  }

  async function handleDelete(id: string, doc: string) {
    if (confirm(`Deseja realmente excluir a solicitação de compra ${doc}?`)) {
      try {
        await deletePurchaseRequest(id);
        push('Solicitação excluída com sucesso.', 'success');
      } catch {
        push('Falha ao excluir solicitação.', 'error');
      }
    }
  }

  return (
    <div className="page">
      <PageHeader
        eyebrow="Gestão"
        title="Compras / Orçamentos"
        subtitle="Solicitação de aprovação de compra de produtos, materiais e orçamentos para a Comissão Administrativa do Clube Dores."
        actions={
          <Button variant="primary" icon="plus" onClick={openNew}>
            Nova solicitação de compra
          </Button>
        }
      />

      <div className="stats-grid stats-grid--compact">
        <StatCard
          label="Total de Pedidos"
          value={formatNumber(requests.length)}
          icon="clipboard"
          tone="neutral"
        />
        <StatCard
          label="Pendentes de Aprovação"
          value={formatNumber(pendentesCount)}
          icon="alert"
          tone="warning"
        />
        <StatCard
          label="Aprovados"
          value={formatNumber(aprovadosCount)}
          icon="check"
          tone="success"
        />
        <StatCard
          label="Valor Aprovado (R$)"
          value={`R$ ${valorTotalGeral.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
          icon="dashboard"
          tone="success"
        />
      </div>

      <Card>
        <div className="filters">
          <label className="search-input search-input--sm">
            <Icon name="search" size={18} />
            <input
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder="Buscar por documento, fornecedor, produto, local ou responsável..."
              autoComplete="off"
            />
          </label>
          <span className="filters__count">{formatNumber(filteredRequests.length)} registros</span>
        </div>

        {filteredRequests.length === 0 ? (
          <EmptyState
            icon="clipboard"
            title="Nenhuma solicitação de compra encontrada"
            description="Crie uma nova solicitação para emissão do documento interno de aprovação em A4."
            action={
              <Button variant="primary" icon="plus" onClick={openNew}>
                Nova solicitação
              </Button>
            }
          />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Nº Documento / Data</th>
                  <th>Fornecedor / Local</th>
                  <th>Itens Discriminados</th>
                  <th>Valor Total</th>
                  <th>Decisão</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {filteredRequests.map((req) => {
                  const tone =
                    req.decisao === 'aprovado'
                      ? 'success'
                      : req.decisao === 'reprovado'
                      ? 'danger'
                      : 'warning';
                  const labelDecisao =
                    req.decisao === 'aprovado'
                      ? 'Aprovado'
                      : req.decisao === 'reprovado'
                      ? 'Reprovado'
                      : 'Pendente';

                  return (
                    <tr key={req.id}>
                      <td>
                        <strong>{req.numeroDocumento}</strong>
                        <div className="muted" style={{ fontSize: '11px' }}>
                          {formatDateTime(req.dataSolicitacao)}
                        </div>
                      </td>
                      <td>
                        <div><strong>{req.fornecedor}</strong></div>
                        <div className="muted" style={{ fontSize: '12px' }}>
                          {req.localAplicacao} ({req.filial})
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{req.itens[0]?.descricao} {req.itens.length > 1 ? `(+${req.itens.length - 1} outros)` : ''}</div>
                        <div className="muted" style={{ fontSize: '11px' }}>
                          Solicitante: {req.responsavelPedido}
                        </div>
                      </td>
                      <td>
                        <strong>R$ {req.valorTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong>
                      </td>
                      <td>
                        <Badge tone={tone}>{labelDecisao}</Badge>
                      </td>
                      <td>
                        <div className="row-actions" style={{ gap: '6px' }}>
                          <Button
                            size="sm"
                            variant="secondary"
                            icon="file"
                            onClick={() => generatePurchaseRequestPdfReport(req)}
                            title="Gerar PDF para a Comissão"
                          >
                            PDF
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => openEdit(req)}
                          >
                            Editar
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => handleDelete(req.id, req.numeroDocumento)}
                          >
                            Excluir
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Modal Criar / Editar Solicitação de Compra */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        wide
        title={editingItem ? `Editar Solicitação de Compra — ${editingItem.numeroDocumento}` : 'Nova Solicitação de Aprovação de Compra'}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button variant="primary" icon="save" onClick={handleSave}>
              Salvar solicitação
            </Button>
          </>
        }
      >
        <form onSubmit={handleSave} className="form-stack">
          <p className="muted">
            Informe o número do documento interno, os produtos e fornecedor para submissão à Comissão Administrativa.
          </p>

          <div className="field-row">
            <label className="field">
              <span>Número do Documento (Nº)</span>
              <input
                value={numeroDocumento}
                onChange={(e) => setNumeroDocumento(e.target.value)}
                placeholder="Ex.: 00001/2026"
                required
                autoComplete="off"
              />
            </label>
            <label className="field">
              <span>Data da Solicitação</span>
              <input
                type="date"
                value={dataSolicitacao}
                onChange={(e) => setDataSolicitacao(e.target.value)}
                required
              />
            </label>
          </div>

          <div className="field-row">
            <label className="field">
              <span>Fornecedor</span>
              <input
                value={fornecedor}
                onChange={(e) => setFornecedor(e.target.value)}
                placeholder="Ex.: Comercial de Materiais Ltda"
                required
                autoComplete="off"
              />
            </label>
            <label className="field">
              <span>Filial</span>
              <select
                value={filial}
                onChange={(e) => setFilial(e.target.value)}
              >
                <option value="Filial 1 - Sede Central">Filial 1 - Sede Central</option>
                <option value="Filial 2 - Sede Campestre">Filial 2 - Sede Campestre</option>
                <option value="Filial 3 - Praia Park">Filial 3 - Praia Park</option>
              </select>
            </label>
          </div>

          <div className="field-row">
            <label className="field">
              <span>Local de Aplicação (Setor)</span>
              <input
                value={localAplicacao}
                onChange={(e) => setLocalAplicacao(e.target.value)}
                placeholder="Ex.: Secretaria Geral / Piscinas"
                required
                autoComplete="off"
              />
            </label>
            <label className="field">
              <span>Responsável pelo Pedido (Solicitante)</span>
              <input
                value={responsavelPedido}
                onChange={(e) => setResponsavelPedido(e.target.value)}
                placeholder="Nome do colaborador"
                required
                autoComplete="off"
              />
            </label>
          </div>

          <div className="field-row">
            <label className="field">
              <span>Decisão da Comissão</span>
              <select
                value={decisao}
                onChange={(e) => setDecisao(e.target.value as 'pendente' | 'aprovado' | 'reprovado')}
              >
                <option value="pendente">Pendente de Avaliação</option>
                <option value="aprovado">Aprovado conforme orçamento</option>
                <option value="reprovado">Reprovado</option>
              </select>
            </label>
          </div>

          <div className="section-box" style={{ marginTop: '12px', border: '1px solid #e0e8e3', padding: '14px', borderRadius: '8px', background: '#fcfdfc' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <strong>Itens Solicitados (Produtos / Materiais)</strong>
              <Button type="button" size="sm" variant="secondary" icon="plus" onClick={addItemRow}>
                Adicionar Item
              </Button>
            </div>

            <div className="table-wrap">
              <table className="table" style={{ fontSize: '12px' }}>
                <thead>
                  <tr>
                    <th>Identificação do Produto / Descrição</th>
                    <th style={{ width: '100px' }}>QTD</th>
                    <th style={{ width: '130px' }}>Valor Unit. (R$)</th>
                    <th style={{ width: '60px' }}>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {itens.map((item, idx) => (
                    <tr key={item.id}>
                      <td>
                        <input
                          value={item.descricao}
                          onChange={(e) => {
                            const val = e.target.value;
                            setItens((prev) =>
                              prev.map((it, i) => (i === idx ? { ...it, descricao: val } : it)),
                            );
                          }}
                          placeholder="Descrição detalhada do produto ou serviço..."
                          required
                          style={{ width: '100%', padding: '6px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          step="any"
                          value={item.quantidade}
                          onChange={(e) => {
                            const val = e.target.value;
                            setItens((prev) =>
                              prev.map((it, i) => (i === idx ? { ...it, quantidade: val } : it)),
                            );
                          }}
                          required
                          style={{ width: '100%', padding: '6px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          step="0.01"
                          value={item.valorUnitario}
                          onChange={(e) => {
                            const val = e.target.value;
                            setItens((prev) =>
                              prev.map((it, i) => (i === idx ? { ...it, valorUnitario: val } : it)),
                            );
                          }}
                          placeholder="0.00"
                          style={{ width: '100%', padding: '6px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                        />
                      </td>
                      <td>
                        <Button
                          type="button"
                          size="sm"
                          variant="danger"
                          icon="close"
                          onClick={() => removeItemRow(idx)}
                          title="Remover item"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <label className="field" style={{ marginTop: '12px' }}>
            <span>Justificativa / Observações para a Comissão</span>
            <textarea
              rows={3}
              value={justificativa}
              onChange={(e) => setJustificativa(e.target.value)}
              placeholder="Descreva a necessidade da aquisição para o clube..."
            />
          </label>
        </form>
      </Modal>
    </div>
  );
}
