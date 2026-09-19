import { api } from "../axios";

export interface ConfiguracoesCompletas {
  geral: Record<string, any>;
  fiscal: Record<string, any>;
  notificacao: Record<string, any>;
  seguranca: Record<string, any>;
  backup: Record<string, any>;
  personalizacao: Record<string, any>;
  sistema: Record<string, any>;
}

export const configuracoesRoutes = {
  async getAll(): Promise<ConfiguracoesCompletas> {
    const { data } = await api.get("/configuracoes");
    return data;
  },

  async save(configs: Partial<ConfiguracoesCompletas>) {
    const { data } = await api.put("/configuracoes", configs);
    return data;
  },

  async getCategoria(categoria: string) {
    const { data } = await api.get(`/configuracoes/${categoria}`);
    return data;
  },

  async saveCategoria(categoria: string, valor: Record<string, any>) {
    const { data } = await api.put(`/configuracoes/${categoria}`, valor);
    return data;
  },

  async reset() {
    const { data } = await api.post("/configuracoes/reset");
    return data;
  },
};