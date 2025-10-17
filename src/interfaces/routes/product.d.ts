interface IProduct {
    // eslint-disabled-next-line @typescript-eslint/no-explicity-any
    id_product: string;
    name_product?: string;
    description?: string;
    logo?: string | null;
    created_at: string;
    updated_at: string;
    date_validate: Date;
    date_venda?: Date;
    price: string;
    quantity: string;
    user_id?: string;
    status: "NAO_VENDIDO" | "VENDIDO" | "EXPIRADO" | "VENDENDO";
}

interface Product {
    id_product: string;
    name_product: string;
    description: string;
    price: string;
    quantity: string;
    date_validate: Date;
    date_venda?: Date;
    logo: string | null;
    status: "VENDIDO" | "NAO_VENDIDO";
    created_at: string;
    updated_at: string;
}

interface IProducts {
    name_product?: string;
    description: string;
    price: string;
    quantity: string;
    date_validate: Date;
    date_venda?: Date;
    logo: string | null;
    status: "NAO_VENDIDO" | "VENDIDO" | "EXPIRADO" | "VENDENDO";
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
    description: string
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


type CreateProductFormValues = z.infer<typeof schema>;


