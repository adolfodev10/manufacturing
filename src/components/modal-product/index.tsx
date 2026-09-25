import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAuthStore } from "@/modules/services/store/auth-store";
import { productRoutes } from "@/modules/services/api/product";
import type { FC } from "react";
import type { ModalCreateProductProps } from "@/interfaces/routes/product";
import { CategoriaSelect } from "../categoria-select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../ui/dialog";
import { Package } from "lucide-react";
import { Label } from "../ui/label";

const schema = z.object({ user_id: z.string().uuid().optional(), categoriaId: z.string().min(1, "Selecione uma categoria"), name_product: z.string().min(3), category: z.string().optional(), price: z.coerce.string(), quantity: z.coerce.string(), date_validade: z.coerce.date().optional() });

interface Product {
  user_id?: string;
  name: string;
  category: string;
  price: string;
  quantity: string;
  date_validate: Date;
  categoriaId: string;
}
type CreateProductFormValue = z.infer<typeof schema>;

export const ModalCreateProductEKO: FC<ModalCreateProductProps> = ({ open, onClose }) => {
  const { register, setValue, control, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<CreateProductFormValue>({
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
        categoriaId: data.categoriaId,
        category: data.category ?? "",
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
      const message = error?.response?.data?.message || error?.response?.data?.error;

      if (status === 409 || message === "Já existe um produto com este nome") {
        toast.error("Produto já cadastrado", {
          description: "Já existe um produto com este nome.",
        });
      } else if (status === 400 && message) {
        toast.error("Dados inválidos", { description: message });
      } else {
        toast.error("Erro ao criar produto", {
          description: message ?? "Tente novamente mais tarde.",
        });
      }
    },
  });

  const onSubmit = async (data: CreateProductFormValue) => {
    await createProductMutation.mutateAsync(data);
  };

  const isPending = createProductMutation.isPending || isSubmitting;

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="sm:max-w-[600px] p-0 overflow-hidden">
        <div className="bg-gradient-to-r from-violet-600 to-purple-600 px-6 py-5">
          <DialogHeader className="p-0">
            <DialogTitle className="flex items-center gap-2 text-white text-xl">
              <Package className="w-5 h-5" />
              Cadastrar Produto
            </DialogTitle>
            <DialogDescription className="text-white/80 text-sm mt-1">
              Preencha os dados abaixo para adicionar um produto
            </DialogDescription>
          </DialogHeader>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="px-6 py-5">
          <div className="grid grid-cols-2 gap-4">

            <div className="space-y-2 sm:col-span-1">
              <Label
                htmlFor="nome"
                className="text-sm font-medium text-gray-700 flex items-center gap-2"
              >
                <Package className="w-4 h-4 text-violet-500" />
                Nome do Produto
              </Label>
              <Input
                type="text"
                id="nome"
                placeholder="Nome"
                className={`h-11 ${errors.name_product ? "border-red-500 focus-visible:ring-red-500" : ""}`}
                {...register("name_product")}
                disabled={isPending}
              />
              {errors.name_product && (
                <p className="text-red-500 text-sm">
                  {errors.name_product.message}
                </p>
              )}
            </div>
            <div className="space-y-2 sm:col-span-1">
              <Label
                className="text-sm font-medium text-gray-700 flex items-center gap-2"
                htmlFor="descricao"
              >
                Categorias
              </Label>
              <Controller
                control={control}
                name="categoriaId"
                render={({ field }) => (
                  <CategoriaSelect
                    value={field.value}
                    onChange={(id, nome) => {
                      field.onChange(id);
                      setValue("category", nome);
                    }}
                    className={`h-11 ${errors.categoriaId ? "border-red-500" : ""}`}
                    disabled={isPending}
                    placeholder="Selecione a categoria"
                  />
                )}
              />
              {errors.categoriaId && (
                <p className="text-red-500 text-sm">{errors.categoriaId.message}</p>
              )}
            </div>

            <div className="space-y-2 sm:col-span-1">
              <Label
                className="text-sm font-medium text-gray-700 flex items-center gap-2"
                htmlFor="preco">Preço do Produto</Label>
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
            </div>

            <div className="space-y-2 sm:col-span-1">
              <Label
                className="text-sm font-medium text-gray-700 flex items-center gap-2"
                htmlFor="quantidade">Quantidade do Produto</Label>
              <Input
                type="number"
                id="quantidade"
                placeholder="Quantidade"
                className="my-6"
                {...register("quantity")}
              />
              {errors.quantity && (
                <p className="text-red-500 text-sm">{errors.quantity?.message}</p>
              )}
            </div>

              <div className="space-y-2 sm:col-span-1">
                <Label
                  className="text-sm font-medium text-gray-700 flex items-center gap-2"
                  htmlFor="data">Data de Expiração</Label>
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
            </div>
          <DialogFooter className="mt-2">
            <Button
              onClick={onClose}
              disabled={isPending}
              variant={"outline"}
              className="border  hover:border-black"
            >
              Cancelar
            </Button>
            <Button
              disabled={isPending}
              type="submit"
              className="bg-black text-white"
            >
              {isPending ? "Cadastrando..." : "Cadastrar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
