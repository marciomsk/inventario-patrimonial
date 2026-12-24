import type { IsoDateTime } from './types';

export type DonationType = 'INTERNA' | 'EXTERNA';

export interface DonationItem {
  plaqueta: string;
  descricao: string;
}

export interface DonationSigner {
  nome: string;
  cargo: string;
}

export interface DonationNotice {
  id: string;
  tipoDoacao: DonationType;
  
  // Declarante
  declarantesNome: string;
  declaranteCpf: string;
  declaranteCodigo: string; // matrícula

  // Beneficiário
  beneficiarioNome: string;
  beneficiarioCnpjCpf: string;

  // Bens doados
  itens: DonationItem[];

  // Data e local
  dataEmissao: string; // formato "Santa Maria, 24 de dezembro de 2026"

  // Assinaturas (3 blocos)
  patrimonio: DonationSigner;
  entrega: DonationSigner;
  recebimento: DonationSigner;

  createdAt: IsoDateTime;
  updatedAt: IsoDateTime;
}
