import { api } from "../axios";

export interface Categoria {
  id: string;
  nome: string;
  descricao?: string | null;
  ativo: boolean;
  created_at: string;
  updated_at: string;
  _count?: {
    produtos: number;
    estoque: number;
  };
}

export const categoriasRoutes = {
  getAll: async (incluirInativas = false): Promise<Categoria[]> => {
    const res = await api.get("/categorias/getAll", {
      params: { incluirInativas },
    });
    return res.data?.data ?? [];
  },

  create: async (body: {
    nome: string;
    descricao?: string;
  }): Promise<Categoria> => {
    const res = await api.post("/categorias/create", body);
    return res.data?.data;
  },

  update: async (
    id: string,
    body: { nome?: string; descricao?: string; ativo?: boolean },
  ): Promise<Categoria> => {
    const res = await api.put(`/categorias/update/${id}`, body);
    return res.data?.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/categorias/delete/${id}`);
  },
};