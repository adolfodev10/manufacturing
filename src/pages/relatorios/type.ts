export interface ProductTotal {
  id?: string;
  id_product?: string;
  name_product: string;
  price: string;
  quantity: string;
  category: string;
  created_at?: string;
  date_validate?: string;
  estado?: string;
  methodPayment?: string;
  user?: { name: string };
  operador?: string;
  operador_nome?: string;
  operador_id?: string;
}

export interface FaturaLocal {
  id?: string;
  numero: string;
  dataEmissao: string | Date;
  cliente: {
    nome: string;
    nif?: string;
    endereco?: string;
    telefone?: string;
    email?: string;
    codigoCliente?: string;
  };
  empresa: {
    nome: string;
    nif: string;
    endereco: string;
    telefone: string;
    email?: string;
  };
  itens: {
    codigo?: string;
    descricao: string;
    quantidade: number;
    precoUnitario: number;
    valor: number;
    imposto: number;
    total: number;
    taxaIVA?: number;
  }[];
  totais: {
    semImpostos: number;
    impostos: number;
    descontos: number;
    totalPagar: number;
  };
  formaPagamento: string;
  operador: string;
  hashFiscal?: string;
  qrCodeData?: string;
  status: string;
  statusAGT?: string;
  observacoes?: string;
  faturaOriginal?: string;
}

export interface SaftPeriod {
  id: string;
  periodo: string;
  dataExportacao: string;
  numFaturas: number;
  total: number;
  status: "valido" | "pendente" | "erro";
  operador: string;
}

export interface RelatorioMensalData {
  week: string;
  date: string;
  calls: number;
  targetCalls: number;
  sales: number;
  targetSales: number;
  salesRate: number;
  revenue: number;
  targetRevenue: number;
}

export interface RelatorioSemanalData {
  day: string;
  date: string;
  calls: number;
  targetCalls: number;
  sales: number;
  targetSales: number;
  salesRate: number;
  revenue: number;
  targetRevenue: number;
}

export type PeriodType = "today" | "week" | "month" | "year" | "custom";
export type MainTabType = "semanal" | "balancete" | "relatorios" | "saft";

export const EMPRESA = {
  nome: "EKO - COMÉRCIO GERAL (SU), LDA",
  endereco1: "Rua Bairro Tala Hady, Nº A",
  endereco2: "Município do Cazenga - LUANDA, ANGOLA",
  telefone: "+244 923 456 789",
  email: "eko.comercial@eko.ao",
  nif: "5003862524",
};

export const MESES = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];