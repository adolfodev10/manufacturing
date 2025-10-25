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
    async delete(id: string) {
        const { data } = await api.delete<Invoice>(`/invoice/delete/${id}`);
        return data;
    }
}

export const invoiceRoutes = new InvoiceRoutes();