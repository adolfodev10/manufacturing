import { FastifyInstance } from "fastify";
import { ZodTypeProvider } from "fastify-type-provider-zod";
import { prisma } from "../../lib/prismaclient";
import { createVendaSchema } from "../../modules/validations/venda/create-venda";

export const CreateVenda = async (app: FastifyInstance) => {
    app.withTypeProvider<ZodTypeProvider>().post('/venda/create', {
        schema: {
            body: createVendaSchema
        },
    },
        async (req, res) => {
            try{
            const { 
                name_product, 
                category, 
                estado, 
                date_venda, 
                methodPayment, 
                price, 
                date_validate, 
                quantity, 
                created_at, 
                updated_at
             } = req.body;
            const venda = await prisma.venda.create({
                data: {
                    name_product: name_product ?? "",
                    category: category ?? "",
                    estado:estado ?? "VENDIDO",
                    methodPayment,
                    price: String(price ?? "0"),
                    date_validate:new Date(date_validate),
                    quantity: quantity ?? "0",
                    date_venda: date_venda ? new Date(date_venda) : new Date(),
                    created_at: new Date(created_at),
                    updated_at: new Date(updated_at),
                },
            });
            return res.status(201).send(venda);
        } catch (error) {
            console.error("Erro ao criar venda:", error);
            return res.status(500).send({
                 message: "Erro interno ao criar venda",
                error: error instanceof Error ? error.message : error,
            });
        }
}
    );
}
