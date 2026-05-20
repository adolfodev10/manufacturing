
// ==================== INTERFACES ====================

import { api } from "../axios";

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
  data?: {
    id_fatura: string;
    numero: string;
    dataEmissao: Date;
    totalPagar: number;
    itens: any[];
    // ... outros campos
  };
  total?: number;
  page?: number;
  limit?: number;
  message?: string;
  error?: string;
}

// ==================== FUNÇÕES ====================

/**
 * Criar uma nova fatura na base de dados
 */
export async function createFatura(
  data: CreateFaturaData
): Promise<FaturaResponse> {
  try {
    const response = await api.post("/fatura/create", data);
    console.log("✅ Fatura guardada na BD:", data.numero);
    return response.data;
  } catch (error: any) {
    console.error("❌ Erro ao guardar fatura:", error?.response?.data || error);
    return {
      success: false,
      message: error?.response?.data?.message || "Erro ao guardar fatura",
    };
  }
}

/**
 * Listar todas as faturas
 */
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
    console.error("❌ Erro ao listar faturas:", error?.response?.data || error);
    return {
      success: false,
      message: "Erro ao listar faturas",
    };
  }
}

/**
 * Buscar fatura por ID
 */
export async function getFaturaById(id: string): Promise<FaturaResponse> {
  try {
    const response = await api.get(`/fatura/${id}`);
    return response.data;
  } catch (error: any) {
    console.error("❌ Erro ao buscar fatura:", error?.response?.data || error);
    return {
      success: false,
      message: "Fatura não encontrada",
    };
  }
}

/**
 * Buscar fatura por número
 */
export async function getFaturaByNumero(
  numero: string
): Promise<FaturaResponse> {
  try {
    const response = await api.get(`/fatura/numero/${encodeURIComponent(numero)}`);
    return response.data;
  } catch (error: any) {
    console.error("❌ Erro ao buscar fatura:", error?.response?.data || error);
    return {
      success: false,
      message: "Fatura não encontrada",
    };
  }
}

/**
 * Atualizar fatura (status, hash AGT, etc.)
 */
export async function updateFatura(
  id: string,
  data: {
    status?: "EMITIDA" | "PAGA" | "CANCELADA";
    statusAGT?: "PENDENTE" | "ENVIADO" | "ERRO";
    hashFiscal?: string;
    qrCodeData?: string;
    codigoValidacao?: string;
  }
): Promise<FaturaResponse> {
  try {
    const response = await api.put(`/fatura/${id}`, data);
    console.log("✅ Fatura atualizada:", id);
    return response.data;
  } catch (error: any) {
    console.error(
      "❌ Erro ao atualizar fatura:",
      error?.response?.data || error
    );
    return {
      success: false,
      message: "Erro ao atualizar fatura",
    };
  }
}