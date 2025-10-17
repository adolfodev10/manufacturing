import { api } from "../axios";


class ClientRoutes {
    async createClient(c: IClient) {
        const response = await api.post<IClient>("/client/create", c);
        return response.data;
    }
    async getAll() {
        const { data } = await api.get("/client/getAll");
        return data;
    }

    async updateClient(id_client: string, c: IClient) {
        const { data } = await api.put<IClient>(`/client/update/${id_client}`, c);
        return data;
    }

    async deleteClient(id: string) {
        const { data } = await api.delete<IClient>(`/client/delete/${id}`);
        return data;
    }
}

export const clientRoutes = new ClientRoutes();