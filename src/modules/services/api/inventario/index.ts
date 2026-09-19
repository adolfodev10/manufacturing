import { api } from "../axios";

export interface InventarioItem {
  id: string;
  inventario_id: string;
  produto_id: string;
  produto_nome: string;
  produto_categoria?: string;
  quantidade_sistema: number;
  quantidade_contada: number;
  divergencia: number;
  valor_divergencia: number;
  observacao?: string;
}

export interface Inventario {
  id: string;
  numero: string;
  data_inicio: string;
  data_fim?: string;
  status: "ABERTO" | "EM_CONTAGEM" | "FINALIZADO" | "CANCELADO";
  responsavel_id: string;
  responsavel_nome: string;
  observacoes?: string;
  total_itens: number;
  itens_corretos: number;
  itens_divergentes: number;
  valor_divergencia: number;
  created_at: string;
  updated_at: string;
  itens?: InventarioItem[];
  _count?: { itens: number };
}

export const inventarioRoutes = {
  async list(params?: { status?: string; page?: number; limit?: number }) {
    const { data } = await api.get("/inventario/list", { params });
    return data;
  },

  async getById(id: string) {
    const { data } = await api.get(`/inventario/${id}`);
    return data;
  },

  async create(payload: {
    responsavel_id: string;
    responsavel_nome: string;
    observacoes?: string;
    categoria?: string;
  }) {
    const { data } = await api.post("/inventario/create", payload);
    return data;
  },

  async updateItem(itemId: string, payload: { quantidade_contada: number; observacao?: string }) {
    const { data } = await api.put(`/inventario/item/${itemId}`, payload);
    return data;
  },

  async finalize(id: string, payload: { usuario_id: string; observacoes?: string }) {
    const { data } = await api.post(`/inventario/${id}/finalize`, payload);
    return data;
  },

  async delete(id: string) {
    const { data } = await api.delete(`/inventario/${id}`);
    return data;
  },

  async getMovimentos(produtoId: string, limit = 50) {
    const { data } = await api.get(`/inventario/movimentos/${produtoId}`, { params: { limit } });
    return data;
  },
};