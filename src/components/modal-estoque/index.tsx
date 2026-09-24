import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAuthStore } from "@/modules/services/store/auth-store";
import type { FC } from "react";
import { estoqueRoutes } from "@/modules/services/api/estoque";
import type { ModalCreateEstoqueProps } from "@/interfaces/routes/product";
import { Package, DollarSign, Calendar, X, LoaderCircle } from "lucide-react";
import { CategoriaSelect } from "../categoria-select";

const schemas = z.object({
  user_id: z.string().uuid().optional(),
  name: z.string().min(3, "Nome deve ter pelo menos 3 caracteres"),
  categoriaId: z.string().min(1, "Selecione uma categoria"),
  category: z.string().optional(),
  preco_compra: z.coerce.number().positive("Preço de compra deve ser positivo"),
  price: z.coerce.number().positive("Preço de venda deve ser positivo"),
  quantity: z.coerce.number().int().positive("Quantidade deve ser um número positivo"),
  date_validade: z.coerce.date(),
});

type CreateEstoqueFormValue = z.infer<typeof schemas>;

interface EstoquePayload {
  user_id?: string;
  name: string;
  categoriaId: string;
  category?: string;
  preco_compra: string;
  price: string;
  quantity: string;
  date_validate: Date;
}

export const ModalCreateProductEstoqueEKO: FC<ModalCreateEstoqueProps> = ({
  open,
  onClose,
}) => {
  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CreateEstoqueFormValue>({
    resolver: zodResolver(schemas) as any,
    defaultValues: {
      name: "",
      categoriaId: "",
      category: "",
      preco_compra: 0,
      price: 0,
      quantity: 0,
      date_validade: new Date(),
    },
  });

  const queryClient = useQueryClient();
  const user = useAuthStore();

  const createProductMutation = useMutation({
    mutationFn: async (data: CreateEstoqueFormValue) => {
      const productPayload: EstoquePayload = {
        user_id: user.user?.id_user,
        name: data.name,
        categoriaId: data.categoriaId,
        category: data.category,
        preco_compra: String(data.preco_compra),
        price: String(data.price),
        quantity: String(data.quantity),
        date_validate: data.date_validade,
      };
      return await estoqueRoutes.createProduct(productPayload as any);
    },
    onSuccess: async (_data, variables) => {
      toast.success("Produto criado com sucesso!", {
        description: `${variables.name} foi adicionado ao estoque.`,
      });
      await queryClient.invalidateQueries({ queryKey: ["produtos-vendidos"] });
      await queryClient.invalidateQueries({ queryKey: ["estoque"] });
      reset();
      onClose();
    },
    onError: (error: any) => {
      if (
        error?.response?.data?.error === "Product name already exists" ||
        error?.response?.status === 400
      ) {
        toast.error("Produto já cadastrado", {
          description: "Um produto com este nome já existe no sistema.",
        });
      } else {
        console.error(error?.response);
        toast.error("Erro ao criar produto no estoque", {
          description: "Tente novamente mais tarde.",
        });
      }
    },
  });

  const onSubmit = (data: CreateEstoqueFormValue) => {
    createProductMutation.mutate(data);
  };

  const isPending = createProductMutation.isPending || isSubmitting;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] p-0 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-violet-600 to-purple-600 px-6 py-5">
          <DialogHeader className="p-0">
            <DialogTitle className="flex items-center gap-2 text-white text-xl">
              <Package className="w-5 h-5" />
              Cadastrar Novo Produto
            </DialogTitle>
            <DialogDescription className="text-white/80 text-sm mt-1">
              Preencha os dados abaixo para adicionar um produto ao estoque
            </DialogDescription>
          </DialogHeader>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="px-6 py-5">
          {/* Grid principal — 1 coluna em mobile, 2 em >= sm */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Nome */}
            <div className="space-y-2 sm:col-span-1">
              <Label
                htmlFor="name"
                className="text-sm font-medium text-gray-700 flex items-center gap-2"
              >
                <Package className="w-4 h-4 text-violet-500" />
                Nome do Produto
              </Label>
              <Input
                id="name"
                type="text"
                placeholder="Ex: Arroz Integral 1kg"
                className={`h-11 ${errors.name ? "border-red-500 focus-visible:ring-red-500" : ""}`}
                {...register("name")}
                disabled={isPending}
              />
              {errors.name && (
                <p className="text-red-500 text-xs flex items-center gap-1">
                  <X className="w-3 h-3" />
                  {errors.name.message}
                </p>
              )}
            </div>

            {/* Categoria */}
            <div className="space-y-2 sm:col-span-1">
              <Label
                htmlFor="categoriaId"
                className="text-sm font-medium text-gray-700 flex items-center gap-2"
              >
                <Package className="w-4 h-4 text-violet-500" />
                Categoria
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
                <p className="text-red-500 text-xs flex items-center gap-1">
                  <X className="w-3 h-3" />
                  {errors.categoriaId.message}
                </p>
              )}
            </div>

            {/* Preço de Compra */}
            <div className="space-y-2 sm:col-span-1">
              <Label
                htmlFor="preco_compra"
                className="text-sm font-medium text-gray-700 flex items-center gap-2"
              >
                <DollarSign className="w-4 h-4 text-orange-500" />
                Preço de Compra (Kz)
              </Label>
              <Input
                id="preco_compra"
                type="number"
                step="0.01"
                placeholder="0,00"
                className={`h-11 ${errors.preco_compra ? "border-red-500 focus-visible:ring-red-500" : ""}`}
                {...register("preco_compra")}
                disabled={isPending}
              />
              {errors.preco_compra && (
                <p className="text-red-500 text-xs flex items-center gap-1">
                  <X className="w-3 h-3" />
                  {errors.preco_compra.message}
                </p>
              )}
            </div>

            {/* Preço de Venda */}
            <div className="space-y-2 sm:col-span-1">
              <Label
                htmlFor="price"
                className="text-sm font-medium text-gray-700 flex items-center gap-2"
              >
                <DollarSign className="w-4 h-4 text-green-500" />
                Preço de Venda (Kz)
              </Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                placeholder="0,00"
                className={`h-11 ${errors.price ? "border-red-500 focus-visible:ring-red-500" : ""}`}
                {...register("price")}
                disabled={isPending}
              />
              {errors.price && (
                <p className="text-red-500 text-xs flex items-center gap-1">
                  <X className="w-3 h-3" />
                  {errors.price.message}
                </p>
              )}
            </div>

            {/* Quantidade */}
            <div className="space-y-2 sm:col-span-1">
              <Label
                htmlFor="quantity"
                className="text-sm font-medium text-gray-700 flex items-center gap-2"
              >
                <Package className="w-4 h-4 text-blue-500" />
                Quantidade
              </Label>
              <Input
                id="quantity"
                type="number"
                step="1"
                placeholder="0"
                className={`h-11 ${errors.quantity ? "border-red-500 focus-visible:ring-red-500" : ""}`}
                {...register("quantity")}
                disabled={isPending}
              />
              {errors.quantity && (
                <p className="text-red-500 text-xs flex items-center gap-1">
                  <X className="w-3 h-3" />
                  {errors.quantity.message}
                </p>
              )}
            </div>

            {/* Data de Validade */}
            <div className="space-y-2 sm:col-span-1">
              <Label
                htmlFor="date_validade"
                className="text-sm font-medium text-gray-700 flex items-center gap-2"
              >
                <Calendar className="w-4 h-4 text-orange-500" />
                Data de Validade
              </Label>
              <Input
                id="date_validade"
                type="date"
                className={`h-11 ${errors.date_validade ? "border-red-500 focus-visible:ring-red-500" : ""}`}
                {...register("date_validade", {
                  valueAsDate: true,
                  setValueAs: (v) => (v ? new Date(v) : new Date()),
                })}
                disabled={isPending}
                min={new Date().toISOString().split("T")[0]}
              />
              {errors.date_validade && (
                <p className="text-red-500 text-xs flex items-center gap-1">
                  <X className="w-3 h-3" />
                  {errors.date_validade.message}
                </p>
              )}
            </div>

            {/* Aviso — ocupa a largura toda */}
            <div className="sm:col-span-2">
              <p className="text-xs text-gray-500">
                * Produtos com data de validade próxima receberão alerta
              </p>
            </div>
          </div>

          {/* Footer */}
          <DialogFooter className="mt-8 gap-3 flex-col-reverse sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isPending}
              className="w-full sm:w-auto border-gray-300 hover:bg-gray-50"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={isPending}
              className="w-full sm:w-auto bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white shadow-md hover:shadow-lg transition-all duration-200"
            >
              {isPending ? (
                <>
                  <LoaderCircle className="w-4 h-4 mr-2 animate-spin" />
                  Cadastrando...
                </>
              ) : (
                <>
                  <Package className="w-4 h-4 mr-2" />
                  Cadastrar Produto
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};