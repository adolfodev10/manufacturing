import { api } from "../axios";

export interface ArmazemResponse {
  id: string;
  nome?: string;
  name?: string;
  descricao?: string;
  endereco?: string;
  telefone?: string;
  email?: string;
  responsavel?: string;
  status?: "ATIVO" | "INATIVO";
  created_at?: string;
  updated_at?: string;
  [key: string]: any;
}

export const armazemRoutes = {
  /**
   * Lista todos os armazéns.
   * GET /armazens
   */
  getAll: async (params?: {
    limit?: number;
    onlyActive?: boolean;
  }): Promise<ArmazemResponse[]> => {
    const res = await api.get("/armazens", { params });
    return res.data?.data ?? res.data ?? [];
  },

  /**
   * Busca um armazém por ID.
   * GET /armazens/:id
   */
  getById: async (id: string): Promise<ArmazemResponse | null> => {
    const res = await api.get(`/armazens/${id}`);
    return res.data?.data ?? null;
  },

  /**
   * Cria um novo armazém.
   * POST /armazens
   */
  create: async (body: {
    nome: string;
    descricao?: string;
    endereco?: string;
    telefone?: string;
    email?: string;
    responsavel?: string;
  }): Promise<ArmazemResponse> => {
    const res = await api.post("/armazens", body);
    return res.data?.data;
  },

  /**
   * Atualiza um armazém.
   * PATCH /armazens/:id
   */
  update: async (
    id: string,
    body: Partial<{
      nome: string;
      descricao: string;
      endereco: string;
      telefone: string;
      email: string;
      responsavel: string;
      status: "ATIVO" | "INATIVO";
    }>,
  ): Promise<ArmazemResponse> => {
    const res = await api.patch(`/armazens/${id}`, body);
    return res.data?.data;
  },

  /**
   * Remove um armazém.
   * DELETE /armazens/:id
   */
  delete: async (id: string): Promise<void> => {
    await api.delete(`/armazens/${id}`);
  },
};