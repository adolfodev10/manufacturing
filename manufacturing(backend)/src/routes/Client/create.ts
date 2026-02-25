import { FastifyInstance } from "fastify";
import { ZodTypeProvider } from "fastify-type-provider-zod";
import z from "zod";
import { prisma } from "../../lib/prismaclient";

export const CreateClient = async (app: FastifyInstance) => {
    app.withTypeProvider<ZodTypeProvider>().post("/client/create", {
        schema: {
            body: z.object({
                name: z.string().min(1, "Nome é obrigatório"),
                telefone: z.string().optional(),
            }),
        },
    },
        async (req, reply) => {
            const { name, telefone } = req.body;

            const client = await prisma.clients.create({
                data: {
                    name,
                    telefone: telefone || ""
                },
            });

            return reply.status(201).send(client);
        }
    );
};