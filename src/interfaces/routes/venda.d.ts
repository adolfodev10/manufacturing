interface IVenda {
    id: string;
    name_product?: string;
    category?: string;
    methodPayment?: "MULTICAIXA_EXPRESS" | "CACHE" | "TPA";
    date_validate: Date;
    price: string;
    quantity: string;
    estado: "VENDIDO" | "VENDENDO" | "NAO_VENDIDO" | "EXPIRADO";
    created_at: string;
    updated_at: string;
    date_venda?: Date;
}

interface IVendaToCreate {
    user_id?: string
    date_venda?: Date
    id?: string;
    name_product?: string;
    category?: string;
    methodPayment?: "MULTICAIXA_EXPRESS" | "CACHE" | "TPA";
    date_validate: Date;
    price: string;
    quantity: string;
    estado: "VENDIDO" | "VENDENDO" | "NAO_VENDIDO" | "EXPIRADO";
    created_at: string;
    updated_at: string;
    date_venda?: Date;
}

