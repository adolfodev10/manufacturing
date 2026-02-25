import { api } from "../axios";

class InvoiceRoutes {
    async createInvoice(invoice: Invoice) {
        const { data } = await api.post<Invoice>(`/invoice/create`, invoice);
        return data;
    }
    async getAll() {
        const { data } = await api.get<Invoice>("/invoice/getAll");
        return data;
    }

    async getById(client_id: string) {
        const { data } = await api.get(`/invoice/client/${client_id}`);
        return data;

    }
    async delete(id: string) {
        const { data } = await api.delete<Invoice>(`/invoice/delete/${id}`);
        return data;
    }
    async update(id: string, invoice: Invoice) {
        const { data } = await api.put<Invoice>(`/invoice/update/${id}`, invoice);
        return data;
    }
}

export const invoiceRoutes = new InvoiceRoutes();