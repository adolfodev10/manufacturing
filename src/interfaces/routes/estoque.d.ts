interface IEstoque {
    id_estoque?: string;
    name_product?: string;
    price: string;
    quantity: string;
    description?: string;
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