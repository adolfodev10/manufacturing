import { api } from "../axios";

class ClientRoutes {
    async createClient(client: { name: string; telefone?: string }) {
        const { data } = await api.post("/client/create", client);
        return data;
    }

    async getAll() {
        const { data } = await api.get("/client/getAll");
        return data;
    }

    async getById(id: string) {
        const { data } = await api.get(`/client/${id}`);
        return data;
    }

    async updateClient(id: string, client: { name: string; telefone?: string; nif?: string }) {
        const { data } = await api.put(`/client/update/${id}`, client);
        return data;
    }

    async deleteClient(id: string) {
        const { data } = await api.delete(`/client/delete/${id}`);
        return data;
    }
}
export const clientRoutes = new ClientRoutes();