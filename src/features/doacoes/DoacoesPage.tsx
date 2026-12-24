import { useMemo, useState, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { PageHeader } from '../../components/PageHeader';
import { Badge, Card, EmptyState } from '../../components/Card';
import { Button } from '../../components/Button';
import { Modal } from '../../components/Modal';
import { useToast } from '../../app/ToastContext';
import { useInventoryData } from '../../hooks/useInventoryData';
import {
  listDonations,
  createDonation,
  updateDonation,
  deleteDonation,
} from '../../db/donationRepository';
import { generateDonationPdfReport } from '../../services/pdfReport';
import { formatDateTime } from '../../domain/format';
import type { DonationNotice, DonationItem, DonationType } from '../../domain/donation';

export function DoacoesPage() {
  const { assets } = useInventoryData();
  const { push } = useToast();
  const donations = useLiveQuery(() => listDonations(), []) ?? [];

  const [term, setTerm] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<DonationNotice | null>(null);

  // Form states
  const [tipoDoacao, setTipoDoacao] = useState<DonationType>('INTERNA');
  const [declarantesNome, setDeclarantesNome] = useState('Clube Recreativo Dores');
  const [declaranteCpf, setDeclaranteCpf] = useState('');
  const [declaranteCodigo, setDeclaranteCodigo] = useState('');
  const [beneficiarioNome, setBeneficiarioNome] = useState('');
  const [beneficiarioCnpjCpf, setBeneficiarioCnpjCpf] = useState('');

  // Itens dinâmicos
  const [itens, setItens] = useState<DonationItem[]>([]);
  const [plaquetaInput, setPlaquetaInput] = useState('');
  const [descricaoInput, setDescricaoInput] = useState('');

  // Data em formato extenso
  const getTodayFormatted = () => {
    const today = new Date();
    const meses = [
      'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
      'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'
    ];
    return `Santa Maria, ${today.getDate()} de ${meses[today.getMonth()]} de ${today.getFullYear()}`;
  };

  const [dataEmissao, setDataEmissao] = useState(getTodayFormatted());

  // Assinaturas
  const [patrNome, setPatrNome] = useState('Responsável pelo Patrimônio');
  const [patrCargo, setPatrCargo] = useState('Gestor de Patrimônio');
  const [entregaNome, setEntregaNome] = useState('Responsável pela Entrega');
  const [entregaCargo, setEntregaCargo] = useState('Representante');
  const [recebNome, setRecebNome] = useState('Responsável pelo Recebimento');
  const [recebCargo, setRecebCargo] = useState('Beneficiário');

  // Buscar descrição automaticamente ao digitar plaqueta
  useEffect(() => {
    const clean = plaquetaInput.trim().toLowerCase();
    if (!clean) return;
    const found = assets.find(
      (a) => a.plaqueta.toLowerCase() === clean || a.plaquetaKey === clean,
    );
    if (found) {
      setDescricaoInput(found.descricao);
    }
  }, [plaquetaInput, assets]);

  const handleAddItm = () => {
    const p = plaquetaInput.trim();
    const d = descricaoInput.trim();
    if (!p) {
      push('Informe ou bipe a plaqueta do bem.', 'error');
      return;
    }
    setItens([...itens, { plaqueta: p, descricao: d || 'Equipamento patrimonial' }]);
    setPlaquetaInput('');
    setDescricaoInput('');
  };

  const handleRemoveItm = (index: number) => {
    setItens(itens.filter((_, i) => i !== index));
  };

  const openCreateModal = () => {
    setEditingItem(null);
    setTipoDoacao('INTERNA');
    setDeclarantesNome('Clube Recreativo Dores');
    setDeclaranteCpf('');
    setDeclaranteCodigo('');
    setBeneficiarioNome('');
    setBeneficiarioCnpjCpf('');
    setItens([]);
    setDataEmissao(getTodayFormatted());
    setPatrNome('Responsável pelo Patrimônio');
    setPatrCargo('Gestor de Patrimônio');
    setEntregaNome('Responsável pela Entrega');
    setEntregaCargo('Representante');
    setRecebNome('Responsável pelo Recebimento');
    setRecebCargo('Beneficiário');
    setModalOpen(true);
  };

  const openEditModal = (d: DonationNotice) => {
    setEditingItem(d);
    setTipoDoacao(d.tipoDoacao);
    setDeclarantesNome(d.declarantesNome);
    setDeclaranteCpf(d.declaranteCpf);
    setDeclaranteCodigo(d.declaranteCodigo);
    setBeneficiarioNome(d.beneficiarioNome);
    setBeneficiarioCnpjCpf(d.beneficiarioCnpjCpf);
    setItens([...d.itens]);
    setDataEmissao(d.dataEmissao);
    setPatrNome(d.patrimonio.nome);
    setPatrCargo(d.patrimonio.cargo);
    setEntregaNome(d.entrega.nome);
    setEntregaCargo(d.entrega.cargo);
    setRecebNome(d.recebimento.nome);
    setRecebCargo(d.recebimento.cargo);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (tipoDoacao === 'EXTERNA' && !beneficiarioNome.trim()) {
      push('Informe o nome do beneficiário.', 'error');
      return;
    }
    if (itens.length === 0) {
      push('Adicione pelo menos um bem doado à lista.', 'error');
      return;
    }

    try {
      const inputData = {
        tipoDoacao,
        declarantesNome,
        declaranteCpf,
        declaranteCodigo,
        beneficiarioNome: tipoDoacao === 'INTERNA' ? declarantesNome : beneficiarioNome,
        beneficiarioCnpjCpf: tipoDoacao === 'INTERNA' ? declaranteCpf : beneficiarioCnpjCpf,
        itens,
        dataEmissao,
        patrimonio: { nome: patrNome, cargo: patrCargo },
        entrega: { nome: entregaNome, cargo: entregaCargo },
        recebimento: { nome: recebNome, cargo: recebCargo },
      };

      if (editingItem) {
        await updateDonation(editingItem.id, inputData);
        push('Declaração de doação atualizada com sucesso!', 'success');
      } else {
        await createDonation(inputData);
        push('Declaração de doação emitida com sucesso!', 'success');
      }

      setModalOpen(false);
    } catch (err: any) {
      push(err?.message || 'Erro ao salvar declaração de doação.', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Tem certeza que deseja excluir esta declaração de doação?')) return;
    try {
      await deleteDonation(id);
      push('Declaração excluída com sucesso.', 'success');
    } catch (err: any) {
      push(err?.message || 'Erro ao excluir declaração.', 'error');
    }
  };

  const filteredDonations = useMemo(() => {
    const q = term.trim().toLowerCase();
    if (!q) return donations;
    return donations.filter(
      (d) =>
        d.beneficiarioNome.toLowerCase().includes(q) ||
        d.declarantesNome.toLowerCase().includes(q) ||
        d.itens.some((i) => i.plaqueta.toLowerCase().includes(q) || i.descricao.toLowerCase().includes(q)),
    );
  }, [donations, term]);

  return (
    <div className="page">
      <PageHeader
        title="Declaração de Doação"
        subtitle="Emissão e controle de Termos de Recebimento de Doação (Clube Recreativo Dores)"
        actions={
          <Button onClick={openCreateModal} variant="primary" icon="plus">
            Nova Declaração
          </Button>
        }
      />

      <div className="toolbar" style={{ marginBottom: 20, display: 'flex', gap: 12 }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <input
            type="text"
            className="input"
            placeholder="Pesquisar por beneficiário, declarante ou plaqueta..."
            value={term}
            onChange={(e) => setTerm(e.target.value)}
          />
        </div>
      </div>

      {filteredDonations.length === 0 ? (
        <EmptyState
          icon="gift"
          title="Nenhuma declaração registrada"
          description="Clique em 'Nova Declaração' para emitir o termo de recebimento de doação de bens patrimoniais."
        />
      ) : (
        <div className="grid grid--cards">
          {filteredDonations.map((d) => (
            <Card key={d.id} className="card-item">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                <div>
                  <Badge tone={d.tipoDoacao === 'INTERNA' ? 'success' : 'info'}>
                    Doação {d.tipoDoacao === 'INTERNA' ? 'Interna' : 'Externa'}
                  </Badge>
                  <h3 style={{ margin: '6px 0 2px 0', fontSize: '16px' }}>{d.beneficiarioNome}</h3>
                  <small style={{ color: '#555' }}>CPF/CNPJ: {d.beneficiarioCnpjCpf || 'Não informado'}</small>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontSize: '11px', color: '#666' }}>{formatDateTime(d.createdAt)}</span>
                </div>
              </div>

              <div style={{ margin: '10px 0', fontSize: '13px', background: '#f8fafc', padding: 8, borderRadius: 6 }}>
                <strong>Declarante:</strong> {d.declarantesNome} {d.declaranteCpf ? `(CPF: ${d.declaranteCpf})` : ''}<br />
                <strong>Itens doados:</strong> {d.itens.length} bem(ns) (Plaquetas: {d.itens.map(i => i.plaqueta).join(', ')})
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 12 }}>
                <Button onClick={() => generateDonationPdfReport(d)} variant="secondary" size="sm" icon="file">
                  PDF
                </Button>
                <Button onClick={() => openEditModal(d)} variant="secondary" size="sm" icon="file">
                  Editar
                </Button>
                <Button onClick={() => handleDelete(d.id)} variant="danger" size="sm" icon="trash">
                  Excluir
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? 'Editar Declaração de Doação' : 'Nova Declaração de Recebimento de Doação'}
      >
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={{ display: 'block', fontWeight: 600, marginBottom: 6, fontSize: '13px' }}>Tipo de Doação</label>
            <div style={{ display: 'flex', gap: 20 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontWeight: 500 }}>
                <input
                  type="radio"
                  name="tipoDoacao"
                  value="INTERNA"
                  checked={tipoDoacao === 'INTERNA'}
                  onChange={() => setTipoDoacao('INTERNA')}
                />
                Interna (Padrão)
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontWeight: 500 }}>
                <input
                  type="radio"
                  name="tipoDoacao"
                  value="EXTERNA"
                  checked={tipoDoacao === 'EXTERNA'}
                  onChange={() => setTipoDoacao('EXTERNA')}
                />
                Externa
              </label>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 10 }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: 4 }}>Nome do Declarante</label>
              <input
                type="text"
                className="input"
                value={declarantesNome}
                onChange={(e) => setDeclarantesNome(e.target.value)}
                required
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: 4 }}>CPF do Declarante</label>
              <input
                type="text"
                className="input"
                placeholder="000.000.000-00"
                value={declaranteCpf}
                onChange={(e) => setDeclaranteCpf(e.target.value)}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: 4 }}>Código / Matrícula</label>
              <input
                type="text"
                className="input"
                placeholder="Matrícula"
                value={declaranteCodigo}
                onChange={(e) => setDeclaranteCodigo(e.target.value)}
              />
            </div>
          </div>

          {tipoDoacao === 'EXTERNA' ? (
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 10 }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: 4 }}>Nome do Beneficiário</label>
                <input
                  type="text"
                  className="input"
                  placeholder="Nome completo ou entidade beneficiada"
                  value={beneficiarioNome}
                  onChange={(e) => setBeneficiarioNome(e.target.value)}
                  required
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: 4 }}>CNPJ / CPF do Beneficiário</label>
                <input
                  type="text"
                  className="input"
                  placeholder="CPF/CNPJ"
                  value={beneficiarioCnpjCpf}
                  onChange={(e) => setBeneficiarioCnpjCpf(e.target.value)}
                />
              </div>
            </div>
          ) : (
            <div style={{ fontSize: '12px', color: '#475569', background: '#f1f5f9', padding: '8px 12px', borderRadius: 6 }}>
              <em>* Na doação interna, o próprio declarante é o beneficiário.</em>
            </div>
          )}

          <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: 12 }}>
            <label style={{ display: 'block', fontWeight: 600, marginBottom: 8, fontSize: '13px' }}>Bens Doados</label>
            <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
              <input
                type="text"
                className="input"
                placeholder="Plaqueta (bipar ou digitar)"
                value={plaquetaInput}
                onChange={(e) => setPlaquetaInput(e.target.value)}
                style={{ width: '150px' }}
              />
              <input
                type="text"
                className="input"
                placeholder="Descrição do bem (automática ou manual)"
                value={descricaoInput}
                onChange={(e) => setDescricaoInput(e.target.value)}
                style={{ flex: 1 }}
              />
              <Button type="button" onClick={handleAddItm} variant="secondary" icon="plus">
                Adicionar
              </Button>
            </div>

            {itens.length > 0 && (
              <div style={{ maxHeight: '150px', overflowY: 'auto', border: '1px solid #cbd5e1', borderRadius: 6, marginBottom: 8 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                  <thead>
                    <tr style={{ background: '#f1f5f9', borderBottom: '1px solid #cbd5e1' }}>
                      <th style={{ padding: '6px 8px', textAlign: 'left', width: '120px' }}>Plaqueta</th>
                      <th style={{ padding: '6px 8px', textAlign: 'left' }}>Descrição</th>
                      <th style={{ padding: '6px 8px', textAlign: 'center', width: '60px' }}>Ação</th>
                    </tr>
                  </thead>
                  <tbody>
                    {itens.map((it, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #e2e8f0' }}>
                        <td style={{ padding: '6px 8px', fontFamily: 'monospace', fontWeight: 600 }}>{it.plaqueta}</td>
                        <td style={{ padding: '6px 8px' }}>{it.descricao}</td>
                        <td style={{ padding: '6px 8px', textAlign: 'center' }}>
                          <button
                            type="button"
                            onClick={() => handleRemoveItm(idx)}
                            style={{ background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer', fontWeight: 'bold' }}
                            title="Remover"
                          >
                            ✕
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: 4 }}>Data e Local de Emissão</label>
            <input
              type="text"
              className="input"
              value={dataEmissao}
              onChange={(e) => setDataEmissao(e.target.value)}
              required
            />
          </div>

          <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: 12 }}>
            <label style={{ display: 'block', fontWeight: 600, marginBottom: 8, fontSize: '13px' }}>Assinaturas (3 Blocos)</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 8 }}>
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, marginBottom: 2 }}>Responsável Patrimônio (Nome)</label>
                <input
                  type="text"
                  className="input"
                  value={patrNome}
                  onChange={(e) => setPatrNome(e.target.value)}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, marginBottom: 2 }}>Cargo (Patrimônio)</label>
                <input
                  type="text"
                  className="input"
                  value={patrCargo}
                  onChange={(e) => setPatrCargo(e.target.value)}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 8 }}>
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, marginBottom: 2 }}>Responsável Entrega (Nome)</label>
                <input
                  type="text"
                  className="input"
                  value={entregaNome}
                  onChange={(e) => setEntregaNome(e.target.value)}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, marginBottom: 2 }}>Cargo (Entrega)</label>
                <input
                  type="text"
                  className="input"
                  value={entregaCargo}
                  onChange={(e) => setEntregaCargo(e.target.value)}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, marginBottom: 2 }}>Responsável Recebimento (Nome)</label>
                <input
                  type="text"
                  className="input"
                  value={recebNome}
                  onChange={(e) => setRecebNome(e.target.value)}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, marginBottom: 2 }}>Cargo (Recebimento)</label>
                <input
                  type="text"
                  className="input"
                  value={recebCargo}
                  onChange={(e) => setRecebCargo(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 12 }}>
            <Button type="button" onClick={() => setModalOpen(false)} variant="secondary">
              Cancelar
            </Button>
            <Button type="submit" variant="primary" icon="save">
              {editingItem ? 'Salvar Alterações' : 'Emitir Declaração'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
