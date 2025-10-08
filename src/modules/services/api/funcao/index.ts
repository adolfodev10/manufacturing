import { api } from "../axios";


class FuncaoRoutes {
    async create(funcao: FuncaoToCreate) {
        const { data } = await api.post<Funcao>("/funcao/create", funcao);
        return Array.isArray(data.funcao) ? data.funcao : []
    }
    async getAll() {
        const { data } = await api.get<FuncaoToGetAll>("/funcao/getAll");
        return data.funcoes
    }

    async getAllNotAdmin() {
        const { data } = await api.get<FuncaoToGetAll>("/funcao/getAllNotAdmin");
        return data.funcoes;
    }
    
    async getById(id: string) {
        const { data } = await api.get<FuncaoById>(`/funcao/${id}`);
        // return Array.isArray(data.funcao) ? data.funcao : []
        return data.funcao
    }

    async getfuncaoByName(name: string) {
        const { data } = await api.get(`/funcao/getByname/${name}`);
        return data
    }
}

export const funcaoRoutes = new FuncaoRoutes();