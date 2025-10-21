import { api } from "../axios";

class EstoqueRoutes {

    async createProduct(e: IEstoque) {
        const response = await api.post<IEstoque>("/stock/create", e);
        return response.data;
    }

    async getAll() {
        const { data } = await api.get("/stock/getAll");
        return data;
    }

    async deleteProduct(estoqueId: string) {
        const { data } = await api.delete<IEstoque>(`/stock/delete/${estoqueId}`);
        return data;
    }

    async updateProduct(estoqueId: string, e: IEstoque) {
        const { data } = await api.put<IEstoque>(`/stock/update/${estoqueId}`, e);
        return data;
    }
}

export const estoqueRoutes = new EstoqueRoutes();