import z from "zod";

export const schema = z.object({
  id_product: z.string().uuid().optional(),
  name: z.string().min(3),
  category: z.string().min(1),
  categoriaId: z.string().min(1).optional(),
  preco_compra: z.coerce.string().optional(),
  price: z.coerce.string(),
  quantity: z.coerce.string(),
  date_validate: z.string().min(1, "Data de validade é obrigatória"),
});