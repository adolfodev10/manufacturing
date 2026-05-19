import { api } from "../axios";

class DividaRoutes {
    async createInvoice(invoice: Divida) {
        const { data } = await api.post<Divida>(`/divida/create`, invoice);
        return data;
    }
    async getAll() {
        const { data } = await api.get<Divida>("/divida/getAll");
        return data;
    }

    async getById(client_id: string) {
        const { data } = await api.get(`/divida/client/${client_id}`);
        return data;

    }
    async delete(id: string) {
        const { data } = await api.delete<Divida>(`/divida/delete/${id}`);
        return data;
    }
    async update(id: string, invoice: Divida) {
        const { data } = await api.put<Divida>(`/divida/update/${id}`, invoice);
        return data;
    }
}

export const invoiceRoutes = new DividaRoutes();