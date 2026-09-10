import { api } from "../axios";

/* ============================================================
   TIPO CRU do backend (Prisma/Fastify)
   ============================================================ */
export interface FaturaBackendRaw {
  id_fatura: string;
  numero: string;
  dataEmissao: string;
  dataVencimento?: string | null;
  clienteNome: string;
  clienteNIF?: string | null;
  clienteEndereco?: string | null;
  clienteTelefone?: string | null;
  clienteEmail?: string | null;
  clienteCodigo?: string | null;
  empresaNome?: string | null;
  empresaNIF?: string | null;
  empresaEndereco?: string | null;
  empresaTelefone?: string | null;
  empresaEmail?: string | null;
  subtotal: number;
  impostos: number;
  descontos?: number | null;
  totalPagar: number;
  operador: string;
  operadorId?: string | null;
  formaPagamento?: string | null;
  observacoes?: string | null;
  status: string;
  statusAGT?: string | null;
  hashFiscal?: string | null;
  qrCodeData?: string | null;
  itens: Array<{
    id: string;
    codigo?: string | null;
    descricao: string;
    quantidade: number;
    precoUnitario: number;
    desconto?: number | null;
    impostos: number;
    total: number;
    taxaIVA?: number | null;
  }>;
  created_at: string;
  updated_at: string;
}

/* ============================================================
   FORMATO usado pelo frontend (FaturaData no Vendas.tsx)
   ============================================================ */
export interface FaturaBackend {
  id: string;
  numero: string;
  dataEmissao: Date;
  dataVencimento?: Date;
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
  itens: Array<{
    codigo?: string;
    descricao: string;
    quantidade: number;
    precoUnitario: number;
    desconto?: number;
    valor: number;
    imposto: number;
    total: number;
    taxaIVA?: number;
  }>;
  totais: {
    semImpostos: number;
    impostos: number;
    descontos: number;
    totalPagar: number;
  };
  formaPagamento: string;
  operador: string;
  operadorId?: string;
  hashFiscal?: string;
  qrCodeData?: string;
  status?: "EMITIDA" | "CANCELADA" | "PAGA";
  statusAGT?: "PENDENTE" | "ENVIADO" | "ERRO";
  observacoes?: string;
}

/* ============================================================
   MAPEAMENTO backend → frontend
   ============================================================ */
export const mapFaturaBackendToFrontend = (
  raw: FaturaBackendRaw,
): FaturaBackend => ({
  id: raw.id_fatura,
  numero: raw.numero,
  dataEmissao: new Date(raw.dataEmissao),
  dataVencimento: raw.dataVencimento ? new Date(raw.dataVencimento) : undefined,
  cliente: {
    nome: raw.clienteNome,
    nif: raw.clienteNIF ?? undefined,
    endereco: raw.clienteEndereco ?? undefined,
    telefone: raw.clienteTelefone ?? undefined,
    email: raw.clienteEmail ?? undefined,
    codigoCliente: raw.clienteCodigo ?? undefined,
  },
  empresa: {
    nome: raw.empresaNome ?? "",
    nif: raw.empresaNIF ?? "",
    endereco: raw.empresaEndereco ?? "",
    telefone: raw.empresaTelefone ?? "",
    email: raw.empresaEmail ?? undefined,
  },
  itens: (raw.itens ?? []).map((i) => ({
    codigo: i.codigo ?? undefined,
    descricao: i.descricao,
    quantidade: i.quantidade,
    precoUnitario: i.precoUnitario,
    desconto: i.desconto ?? 0,
    valor: i.precoUnitario * i.quantidade - (i.desconto ?? 0),
    imposto: i.impostos,
    total: i.total,
    taxaIVA: i.taxaIVA ?? 14,
  })),
  totais: {
    semImpostos: raw.subtotal,
    impostos: raw.impostos,
    descontos: raw.descontos ?? 0,
    totalPagar: raw.totalPagar,
  },
  formaPagamento: raw.formaPagamento ?? "—",
  operador: raw.operador,
  operadorId: raw.operadorId ?? undefined,
  hashFiscal: raw.hashFiscal ?? undefined,
  qrCodeData: raw.qrCodeData ?? undefined,
  status: raw.status as "EMITIDA" | "PAGA" | "CANCELADA",
  statusAGT: (raw.statusAGT ?? "PENDENTE") as "PENDENTE" | "ENVIADO" | "ERRO",
  observacoes: raw.observacoes ?? undefined,
});

/* ============================================================
   ROTAS — apontam para os endpoints REAIS do backend
   ============================================================ */
export const faturaRoutes = {
  /** FONTE DE VERDADE do histórico */
  async getByOperador(operadorId: string): Promise<FaturaBackend[]> {
    const { data } = await api.get(`/fatura/operador/${operadorId}`);
    const lista: FaturaBackendRaw[] = data?.data ?? [];
    return lista.map(mapFaturaBackendToFrontend);
  },

  /** Lista todas (paginado) */
  async getAll(params?: {
    page?: number;
    limit?: number;
    status?: string;
    operador?: string;
    search?: string;
  }): Promise<FaturaBackend[]> {
    const { data } = await api.get("/fatura/getAll", { params });
    const lista: FaturaBackendRaw[] = data?.data ?? [];
    return lista.map(mapFaturaBackendToFrontend);
  },

  /** Busca por ID */
  async getById(id: string): Promise<FaturaBackend | null> {
    const { data } = await api.get(`/fatura/${id}`);
    if (!data?.data) return null;
    return mapFaturaBackendToFrontend(data.data);
  },

  /** Criar fatura */
  async create(payload: any) {
    const { data } = await api.post("/fatura/create", payload);
    return data;
  },
};

/* ============================================================
   Tipos auxiliares mantidos para compatibilidade
   ============================================================ */
export interface CreateFaturaData {
  numero: string;
  dataEmissao: string;
  dataVencimento?: string;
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
    desconto?: number;
    valor: number;
    imposto: number;
    total: number;
    taxaIVA?: number;
  }[];
  totais: {
    semImpostos: number;
    impostos: number;
    descontos?: number;
    totalPagar: number;
  };
  formaPagamento: string;
  operador: string;
  operadorId?: string;
  hashFiscal?: string;
  qrCodeData?: string;
  statusAGT?: string;
}

export interface FaturaResponse {
  success: boolean;
  data?: any;
  total?: number;
  page?: number;
  limit?: number;
  message?: string;
  error?: string;
}

/* ============================================================
   FUNÇÕES soltas (mantidas para compatibilidade com imports antigos)
   ============================================================ */
export async function createFatura(payload: any) {
  return faturaRoutes.create(payload);
}

export async function getAllFaturas(params?: {
  page?: number;
  limit?: number;
  status?: string;
  operador?: string;
  search?: string;
}): Promise<FaturaResponse> {
  try {
    const response = await api.get("/fatura/getAll", { params });
    return response.data;
  } catch (error: any) {
    console.error("Erro ao listar faturas:", error?.response?.data || error);
    return { success: false, message: "Erro ao listar faturas" };
  }
}

export async function getFaturaById(id: string): Promise<FaturaResponse> {
  try {
    const response = await api.get(`/fatura/${id}`);
    return response.data;
  } catch (error: any) {
    console.error("Erro ao buscar fatura:", error?.response?.data || error);
    return { success: false, message: "Fatura não encontrada" };
  }
}

export async function getFaturaByNumero(
  numero: string,
): Promise<FaturaResponse> {
  try {
    const response = await api.get(
      `/fatura/numero/${encodeURIComponent(numero)}`,
    );
    return response.data;
  } catch (error: any) {
    console.error("Erro ao buscar fatura:", error?.response?.data || error);
    return { success: false, message: "Fatura não encontrada" };
  }
}

export async function updateFatura(
  id: string,
  data: {
    status?: "EMITIDA" | "PAGA" | "CANCELADA";
    statusAGT?: "PENDENTE" | "ENVIADO" | "ERRO";
    hashFiscal?: string;
    qrCodeData?: string;
    codigoValidacao?: string;
  },
): Promise<FaturaResponse> {
  try {
    const response = await api.put(`/fatura/${id}`, data);
    return response.data;
  } catch (error: any) {
    console.error("Erro ao atualizar fatura:", error?.response?.data || error);
    return { success: false, message: "Erro ao atualizar fatura" };
  }
}