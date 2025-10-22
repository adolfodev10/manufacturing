import z from "zod";

export const schema = z.object({
    id_product: z.string().uuid().optional(),
    name: z.string().min(3),
    category: z.string().min(4),
    price: z.string(),
    quantity: z.string(),
    date_validate: z.string().min(1, "Data de validade é obrigatória"),
})