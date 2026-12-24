import { db } from './database';
import { createId, nowIso } from '../domain/id';
import { cleanText } from '../domain/plaqueta';
import type { DonationNotice, DonationItem, DonationSigner, DonationType } from '../domain/donation';

export interface DonationInput {
  tipoDoacao?: DonationType;
  declarantesNome?: string;
  declaranteCpf?: string;
  declaranteCodigo?: string;
  beneficiarioNome?: string;
  beneficiarioCnpjCpf?: string;
  itens: DonationItem[];
  dataEmissao?: string;
  patrimonio?: DonationSigner;
  entrega?: DonationSigner;
  recebimento?: DonationSigner;
}

export async function listDonations(): Promise<DonationNotice[]> {
  const items = await db.donations.toArray();
  return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getDonation(id: string): Promise<DonationNotice | null> {
  return (await db.donations.get(id)) ?? null;
}

export async function createDonation(input: DonationInput): Promise<DonationNotice> {
  const now = nowIso();
  const today = new Date();
  const meses = [
    'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
    'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'
  ];
  const dia = today.getDate();
  const mes = meses[today.getMonth()];
  const ano = today.getFullYear();
  const defaultDateStr = `Santa Maria, ${dia} de ${mes} de ${ano}`;

  const donation: DonationNotice = {
    id: createId(),
    tipoDoacao: input.tipoDoacao ?? 'INTERNA',
    declarantesNome: cleanText(input.declarantesNome) || 'Clube Recreativo Dores',
    declaranteCpf: cleanText(input.declaranteCpf) || '',
    declaranteCodigo: cleanText(input.declaranteCodigo) || '',
    beneficiarioNome: cleanText(input.beneficiarioNome) || '',
    beneficiarioCnpjCpf: cleanText(input.beneficiarioCnpjCpf) || '',
    itens: input.itens.map((item) => ({
      plaqueta: cleanText(item.plaqueta),
      descricao: cleanText(item.descricao),
    })),
    dataEmissao: cleanText(input.dataEmissao) || defaultDateStr,
    patrimonio: {
      nome: cleanText(input.patrimonio?.nome) || 'Responsável Patrimônio',
      cargo: cleanText(input.patrimonio?.cargo) || 'Gestor de Patrimônio',
    },
    entrega: {
      nome: cleanText(input.entrega?.nome) || 'Responsável Entrega',
      cargo: cleanText(input.entrega?.cargo) || 'Representante',
    },
    recebimento: {
      nome: cleanText(input.recebimento?.nome) || 'Responsável Recebimento',
      cargo: cleanText(input.recebimento?.cargo) || 'Beneficiário / Representante',
    },
    createdAt: now,
    updatedAt: now,
  };

  await db.donations.add(donation);
  return donation;
}

export async function updateDonation(id: string, input: DonationInput): Promise<DonationNotice> {
  return db.transaction('rw', db.donations, async () => {
    const item = await db.donations.get(id);
    if (!item) throw new Error('Declaração de doação não encontrada.');
    const now = nowIso();

    const updated: DonationNotice = {
      ...item,
      tipoDoacao: input.tipoDoacao ?? item.tipoDoacao,
      declarantesNome: input.declarantesNome !== undefined ? cleanText(input.declarantesNome) : item.declarantesNome,
      declaranteCpf: input.declaranteCpf !== undefined ? cleanText(input.declaranteCpf) : item.declaranteCpf,
      declaranteCodigo: input.declaranteCodigo !== undefined ? cleanText(input.declaranteCodigo) : item.declaranteCodigo,
      beneficiarioNome: input.beneficiarioNome !== undefined ? cleanText(input.beneficiarioNome) : item.beneficiarioNome,
      beneficiarioCnpjCpf: input.beneficiarioCnpjCpf !== undefined ? cleanText(input.beneficiarioCnpjCpf) : item.beneficiarioCnpjCpf,
      itens: input.itens ? input.itens.map((i) => ({ plaqueta: cleanText(i.plaqueta), descricao: cleanText(i.descricao) })) : item.itens,
      dataEmissao: input.dataEmissao !== undefined ? cleanText(input.dataEmissao) : item.dataEmissao,
      patrimonio: {
        nome: input.patrimonio?.nome !== undefined ? cleanText(input.patrimonio.nome) : item.patrimonio.nome,
        cargo: input.patrimonio?.cargo !== undefined ? cleanText(input.patrimonio.cargo) : item.patrimonio.cargo,
      },
      entrega: {
        nome: input.entrega?.nome !== undefined ? cleanText(input.entrega.nome) : item.entrega.nome,
        cargo: input.entrega?.cargo !== undefined ? cleanText(input.entrega.cargo) : item.entrega.cargo,
      },
      recebimento: {
        nome: input.recebimento?.nome !== undefined ? cleanText(input.recebimento.nome) : item.recebimento.nome,
        cargo: input.recebimento?.cargo !== undefined ? cleanText(input.recebimento.cargo) : item.recebimento.cargo,
      },
      updatedAt: now,
    };

    await db.donations.put(updated);
    return updated;
  });
}

export async function deleteDonation(id: string): Promise<void> {
  await db.donations.delete(id);
}
