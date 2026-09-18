interface Estoque {
    id_estoque: string;
    id_product?: string;
    name: string;
    category?: string;
    categoriaId?:string;
    preco_compra?:string;
    quantity: string;
    price: string;
    date_validate: Date;
    quantity_out?: string;
    estado?: "NAO_VENDIDO" | "VENDIDO" | "EXPIRADO" | "VENDENDO";
    created_at: string;
    updated_at: string;
    user_id: string;
}

// No payload do createProduct, garante que envia preco_compra e categoriaId
export interface CreateEstoquePayload {
  user_id?: string;
  name: string;
  categoriaId?: string;
  category?: string;
  preco_compra?: string;
  price: string;
  quantity: string;
  date_validate: Date | string;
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

interface IEstoques {
    name?: string;
    category: string;
    price: string;
    quantity: string;
    estado?: string;
    created_at: string;
    updated_at: string;
    user_id?: string;
    date_validate: Date;
}
interface IEstoque {
    // eslint-disabled-next-line @typescript-eslint/no-explicity-any
    id_estoque: string;
    name?: string;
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