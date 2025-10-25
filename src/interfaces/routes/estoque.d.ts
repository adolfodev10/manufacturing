interface Estoque {
    id_estoque: string;
    name: string;
    category?: string;
    quantity: string;
    price: string;
    date_validate: Date;
    quantity_out?: string;
    estado?: "NAO_VENDIDO" | "VENDIDO" | "EXPIRADO" | "VENDENDO";
    created_at: string;
    updated_at: string;
    user_id: string;
}

interface EstoqueToCreate {
    id_estoque?: string;
    name: string;
    category?: string;
    quantity: string;
    price: string;
    date_validate: Date;
    estado?: string;
    created_at: string;
    updated_at: string;
}
interface IEstoque {
    id_estoque?: string;
    name_product?: string;
    price: string;
    quantity: string;
    category?: string;
    date_validate: Date;
    estado?: string;
    created_at: string;
    updated_at: string;
    user_id?: string;
}

interface EstoqueTotal {
    price: string;
    quantity: string;
}