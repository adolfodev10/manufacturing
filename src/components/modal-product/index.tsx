import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "../ui/alert-dialog";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAuthStore } from "@/modules/services/store/auth-store";
import { productRoutes } from "@/modules/services/api/product";
import type { FC } from "react";
import type { CreateProductFormValues, ModalCreateProductProps } from "@/interfaces/routes/product";

const schema = z.object({ user_id: z.string().uuid().optional(), name_product: z.string().min(3), category: z.string().min(4), price: z.coerce.string(), quantity: z.coerce.string(), date_validade: z.coerce.date().optional() });

interface Product {
  user_id?: string;
  name: string;
  category: string;
  price: string;
  quantity: string;
  date_validate: Date;
}
type CreateProductFormValue = z.infer<typeof schema>;

export const ModalCreateProductEKO: FC<ModalCreateProductProps> = ({ open, onClose }) => {
  const { register, handleSubmit, reset, formState: { errors } } = useForm<CreateProductFormValue>({
    resolver: zodResolver(schema as any),
  });

  const queryClient = useQueryClient();
  const user = useAuthStore();
  const createProductMutation = useMutation({
    mutationFn: async (data: CreateProductFormValue) => {
      // @ts-ignore
      const productPayload: Product = {
        user_id: user.user?.id_user,
        name: data.name_product,
        category: data.category,
        price: String(data.price) ?? 0,
        quantity: String(data.quantity) ?? 0,
        ...(data.date_validade && {
          date_validate: data.date_validade.toISOString().split("T")[0]
        }),
      };
      const response = await productRoutes.createProduct(productPayload as any);
      return response;
    },

    onSuccess: async () => {
      toast.success("Produto Criado com sucesso");
      await queryClient.invalidateQueries();
      reset();
      onClose();
    },
    onError: (error: any) => {
      const status = error?.response?.status;
      const message = error?.response?.data.message;
      console.log(error);
      if (status === 409 || message === "Já existe um produto com este nome") {
        toast.error("Produto Já Cadastrado", {
          description: "Já existe um produto com este nome."
        });
      } else {
        toast.error("Erro ao criar produto");
      }
    },
  });

  const onSubmit = async (data: CreateProductFormValues) => {
    await createProductMutation.mutate(data);
  };
  return (
    <AlertDialog open={open}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="font-medium text-start text-xl mb-6">
            Cadastrar Produto
          </AlertDialogTitle>
        </AlertDialogHeader>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-4">
            <label htmlFor="nome">Nome do Produto</label>
            <Input
              type="text"
              id="nome"
              placeholder="Nome"
              className="my-6"
              {...register("name_product")}
            />
            {errors.name_product && (
              <p className="text-red-500 text-sm">
                {errors.name_product.message}
              </p>
            )}
            <label htmlFor="descricao">Descrição do Produto</label>
            <Input
              type="text"
              id="descricao"
              placeholder="Descrição"
              className="my-6"
              {...register("category")}
            />
            {errors.category && (
              <p className="text-red-500 text-sm">{errors.category.message}</p>
            )}
            <label htmlFor="preco">Preço do Produto</label>
            <Input
              type="number"
              id="preco"
              placeholder="Preço"
              className="my-6"
              {...register("price")}
            />
            {errors.price && (
              <p className="text-red-500 text-sm">{errors.price.message}</p>
            )}
            <label htmlFor="quantidade">Quantidade do Produto</label>
            <Input
              type="number"
              id="quantidade"
              placeholder="Quantidade"
              className="my-6"
              {...register("quantity")}
            />
            <label htmlFor="data">Data de Expiração</label>
            <Input
              type="date"
              id="data"
              className="my-6"
              placeholder="Data de Expiração"
              {...register("date_validade")}
            />
            {errors.date_validade && (
              <p className="text-red-500 text-sm">
                {errors.date_validade.message}
              </p>
            )}
          </div>
          <AlertDialogFooter className="mt-2">
            <AlertDialogCancel
              onClick={onClose}
              className="border border-red-600 text-red-600 hover:text-red-600"
            >
              Cancelar
            </AlertDialogCancel>
            <Button
              disabled={createProductMutation.isPending}
              type="submit"
              className="bg-black text-white"
            >
              {createProductMutation.isPending ? "Cadastrando..." : "Cadastrar"}
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
};
