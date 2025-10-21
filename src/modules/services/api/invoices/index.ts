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
}

export const invoiceRoutes = new InvoiceRoutes();