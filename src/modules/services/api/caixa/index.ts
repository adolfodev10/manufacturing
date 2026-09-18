import { api } from "../axios";  // ajusta ao teu wrapper (axios/fetch)

export interface CaixaResponse {
  id: string;
  operador: string;
  operadorId: string;
  status: "ABERTA" | "FECHADA";
  valorInicial: number;
  valorFinal?: number | null;
  totalVendas: number;
  totalDinheiro: number;
  totalTPA: number;
  totalFaturas: number;
  data_abertura: string;
  data_fechadura?: string | null;
  observacoes?: string | null;
  faturas?: any[];
}

export interface ResumoCaixa {
  valorInicial: number;
  totalVendas: number;
  totalDinheiro: number;
  totalTPA: number;
  totalFaturas: number;
  saldoFinal: number;
}

export const caixaRoutes = {
  abrir: async (body: {
    operador: string;
    operador_id: string;
    valorInicial: number;
    observacoes?: string;
  }): Promise<CaixaResponse> => {
    const res = await api.post("/caixa/abrir", body);
    return res.data?.data;
  },

  getAberto: async (operadorId: string): Promise<CaixaResponse | null> => {
    const res = await api.get(`/caixa/aberto/${operadorId}`);
    return res.data?.data ?? null;
  },

  getResumo: async (caixaId: string): Promise<ResumoCaixa> => {
    const res = await api.get(`/caixa/${caixaId}/resumo`);
    return res.data?.data;
  },

  fechar: async (body: {
    caixaId: string;
    valorFinal?: number;
    observacoes?: string;
  }): Promise<CaixaResponse> => {
    const res = await api.patch("/caixa/fechar", body);
    return res.data?.data;
  },

  getAll: async (params?: {
    operadorId?: string;
    status?: "ABERTA" | "FECHADA";
  }): Promise<CaixaResponse[]> => {
    const res = await api.get("/caixa/getAll", { params });
    return res.data?.data ?? res.data?.caixas ?? [];
  },
};