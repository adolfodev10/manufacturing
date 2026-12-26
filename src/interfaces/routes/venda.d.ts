import { string } from "zod";

interface IVenda {
  id: string;
  name_product?: string;
  category?: string;
  methodPayment?: "MISTO" | "CACHE" | "TPA";
  date_validate: Date;
  price: string;
  quantity: string;
  estado: "VENDIDO" | "VENDENDO" | "NAO_VENDIDO" | "EXPIRADO";
  created_at: string;
  updated_at: string;
  date_venda?: Date;
}

interface IVendaToCreate {
  id_user: string;

  armazem_id: string;
  caixa_id: string;
  cliente_id: string;

  id?: string;
  name_product: string;
  category?: string;

  methodPayment: "MISTO" | "CACHE" | "TPA";

  date_validate: Date;
  date_venda?: Date;

  price: string;
  quantity: string;

  estado: "VENDIDO" | "VENDENDO" | "NAO_VENDIDO" | "EXPIRADO";

  created_at: string;
  updated_at: string;

  client_name?: string;
  client_nif?: string;

  payment_details: {
    cache: number;
    tpa: number;
    total: number;
  };
  armazem_id: string;
  caixa_id: string;
  cliente_id: string;
}