import type { schema } from "@/lib/schema";

interface IProduct {
    // eslint-disabled-next-line @typescript-eslint/no-explicity-any
    id?: any;
    id_product: string;
    user?: { id_user: string; name: string };
    name_product: string;

    category?: string;
    categoriaId?:string;
    preco_compra?:string;

    logo?: string | null;
    created_at?: string;
    updated_at?: string;
    date_validate?: Date;
    date_venda?: Date;
    price: string;
    quantity: string;
    user_id?: string;
    methodPayment?: "MISTO" | "CACHE" | "TPA";
    estado: "NAO_VENDIDO" | "VENDIDO" | "EXPIRADO" | "VENDENDO";
    users?: IUser
}

interface Product {
    id_estoque?: string;
    id_product: string;
    name_product: string;

    category: string;
    categoriaId?:string;
    preco_compra?:string;
    
    user_id: string;
    price: string;
    quantity: string;
    date_validate?: Date;
    estado: "NAO_VENDIDO" | "VENDIDO" | "EXPIRADO" | "VENDENDO";
    created_at?: string;
    updated_at?: string;
    logo?: string | null;
    vendas?: { id_venda: string; name_venda: string; quantity: string; date_validate: string; price: string; category: string; user_id: string; product_id: string; created_at: string; updated_at: string }[];
}

interface IProducts {
    name_product?: string;
    category: string;
    categoriaId?:string;
    price: string;
    preco_compra?:string;
    quantity: string;
    date_validate: Date;
    date_venda?: Date;
    logo?: string | null;
    estado: "NAO_VENDIDO" | "VENDIDO" | "EXPIRADO" | "VENDENDO";
    created_at: string;
    updated_at: string;

}

interface ProductTotal {
    price: string;
    quantity: string;
}

interface IProductToCreate {
    category_id: string
    subctegory_id: string
    name_product?: string
    category: string
    quantity: string
    image: string
    price: string
    business_id?: string
    is_listed?: boolean
    date_validate: string;
    date_venda?: Date;
}

interface ModalCreateProductProps {
    open: boolean;
    onClose: () => void;
}

interface ModalCreateEstoqueProps {
    open: boolean;
    onClose: () => void;
}

type CreateProductFormValues = z.infer<typeof schema>;