import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle,
} from "../ui/dialog";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "../ui/select";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAuthStore } from "@/modules/services/store/auth-store";
import type { FC } from "react";
import { estoqueRoutes } from "@/modules/services/api/estoque";
import type { ModalCreateEstoqueProps } from "@/interfaces/routes/product";
import {
  Package, DollarSign, Calendar, X, LoaderCircle, Barcode, Percent, MapPin, Factory,
} from "lucide-react";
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
  codigo_interno: z.string().optional(),
  codigo_barra: z.string().optional(),
  codigo_manual: z.string().optional(),
  marca: z.string().optional(),
  modelo: z.string().optional(),
  familia: z.string().optional(),
  sub_familia: z.string().optional(),
  grupo: z.string().optional(),
  unidade: z.string().optional(),
  local: z.string().optional(),
  data_fabrico: z.string().optional(),
  percent_ganho: z.string().optional(),
  taxa_iva: z.string().optional(),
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
  codigo_interno?: string;
  codigo_barra?: string;
  codigo_manual?: string;
  marca?: string;
  modelo?: string;
  familia?: string;
  sub_familia?: string;
  grupo?: string;
  unidade?: string;
  local?: string;
  data_fabrico?: string;
  percent_ganho?: string;
  taxa_iva?: string;
}

const UNIDADES = [
  { value: "UN", label: "Unidade" },
  { value: "KG", label: "Quilograma" },
  { value: "L", label: "Litro" },
  { value: "CX", label: "Caixa" },
  { value: "PCT", label: "Pacote" },
  { value: "G", label: "Grama" },
];

const LOCAIS = [
  { value: "LOJA", label: "Loja" },
  { value: "ARMAZEM", label: "Armazém" },
  { value: "PARQUE", label: "Parque" },
  { value: "ZONA_A", label: "Zona A" },
  { value: "ZONA_B", label: "Zona B" },
];

export const ModalCreateProductEstoqueEKO: FC<ModalCreateEstoqueProps> = ({
  open, onClose,
}) => {
  const {
    register, handleSubmit, reset, control, setValue, watch,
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
      codigo_interno: "",
      codigo_barra: "",
      codigo_manual: "",
      marca: "",
      modelo: "",
      familia: "",
      sub_familia: "",
      grupo: "",
      unidade: "UN",
      local: "LOJA",
      data_fabrico: "",
      percent_ganho: "",
      taxa_iva: "14",
    },
  });

  const queryClient = useQueryClient();
  const user = useAuthStore();

  const precoCompraWatch = watch("preco_compra");
  const precoVendaWatch = watch("price");

  const percentGanho = (() => {
    const compra = Number(precoCompraWatch) || 0;
    const venda = Number(precoVendaWatch) || 0;
    if (compra <= 0 || venda <= 0) return 0;
    return ((venda - compra) / compra) * 100;
  })();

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
        codigo_interno: data.codigo_interno,
        codigo_barra: data.codigo_barra,
        codigo_manual: data.codigo_manual,
        marca: data.marca,
        modelo: data.modelo,
        familia: data.familia,
        sub_familia: data.sub_familia,
        grupo: data.grupo,
        unidade: data.unidade,
        local: data.local,
        data_fabrico: data.data_fabrico,
        percent_ganho: data.percent_ganho || percentGanho.toFixed(2),
        taxa_iva: data.taxa_iva,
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
      console.error("Erro completo:", error?.response?.data);
      if (
        error?.response?.data?.error === "Product name already exists" ||
        error?.response?.status === 400
      ) {
        toast.error("Produto já cadastrado", {
          description: "Um produto com este nome já existe no sistema.",
        });
      } else {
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
      <DialogContent className="sm:max-w-[720px] p-0 overflow-hidden max-h-[90vh] overflow-y-auto">
        <div className="bg-gradient-to-r from-violet-600 to-purple-600 px-6 py-5 sticky top-0 z-10">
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

        <form onSubmit={handleSubmit(onSubmit)} className="px-6 py-5 space-y-5">
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2 border-b pb-2">
              <Barcode className="w-4 h-4 text-violet-600" />
              Identificação
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-gray-600">Cód. Interno</Label>
                <Input {...register("codigo_interno")} placeholder="Ex: 0001" className="h-10" disabled={isPending} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-gray-600">Cód. Barra</Label>
                <Input {...register("codigo_barra")} placeholder="EAN-13" className="h-10" disabled={isPending} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-gray-600">Cód. Manual</Label>
                <Input {...register("codigo_manual")} placeholder="Ex: 28" className="h-10" disabled={isPending} />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2 border-b pb-2">
              <Package className="w-4 h-4 text-violet-600" />
              Produto
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="name" className="text-xs font-medium text-gray-600">Designação *</Label>
                <Input
                  id="name"
                  placeholder="Ex: Arroz Integral 1kg"
                  className={`h-10 ${errors.name ? "border-red-500" : ""}`}
                  {...register("name")}
                  disabled={isPending}
                />
                {errors.name && (
                  <p className="text-red-500 text-xs flex items-center gap-1">
                    <X className="w-3 h-3" />{errors.name.message}
                  </p>
                )}
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="categoriaId" className="text-xs font-medium text-gray-600">Categoria *</Label>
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
                      className={`h-10 ${errors.categoriaId ? "border-red-500" : ""}`}
                      disabled={isPending}
                      placeholder="Selecione a categoria"
                    />
                  )}
                />
                {errors.categoriaId && (
                  <p className="text-red-500 text-xs flex items-center gap-1">
                    <X className="w-3 h-3" />{errors.categoriaId.message}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-gray-600">Marca</Label>
                <Input {...register("marca")} placeholder="Ex: Diferenciado" className="h-10" disabled={isPending} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-gray-600">Modelo</Label>
                <Input {...register("modelo")} placeholder="Ex: Diferenciado" className="h-10" disabled={isPending} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-gray-600">Família</Label>
                <Input {...register("familia")} placeholder="Ex: Produtos" className="h-10" disabled={isPending} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-gray-600">Sub Família</Label>
                <Input {...register("sub_familia")} placeholder="Ex: Bebidas" className="h-10" disabled={isPending} />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label className="text-xs font-medium text-gray-600">Grupo</Label>
                <Input {...register("grupo")} placeholder="Ex: Diferenciado" className="h-10" disabled={isPending} />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2 border-b pb-2">
              <DollarSign className="w-4 h-4 text-violet-600" />
              Preços e Impostos
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="preco_compra" className="text-xs font-medium text-gray-600">Preço de Compra (Kz) *</Label>
                <Input
                  id="preco_compra"
                  type="number"
                  step="0.01"
                  placeholder="0,00"
                  className={`h-10 ${errors.preco_compra ? "border-red-500" : ""}`}
                  {...register("preco_compra")}
                  disabled={isPending}
                />
                {errors.preco_compra && (
                  <p className="text-red-500 text-xs flex items-center gap-1">
                    <X className="w-3 h-3" />{errors.preco_compra.message}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="price" className="text-xs font-medium text-gray-600">Preço de Venda (Kz) *</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  placeholder="0,00"
                  className={`h-10 ${errors.price ? "border-red-500" : ""}`}
                  {...register("price")}
                  disabled={isPending}
                />
                {errors.price && (
                  <p className="text-red-500 text-xs flex items-center gap-1">
                    <X className="w-3 h-3" />{errors.price.message}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-gray-600 flex items-center gap-1">
                  <Percent className="w-3 h-3" /> Percent. Ganho
                </Label>
                <Input value={percentGanho.toFixed(2)} readOnly className="h-10 bg-gray-50 text-gray-500" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-gray-600">Taxa IVA (%)</Label>
                <Select value={watch("taxa_iva") || "14"} onValueChange={(v) => setValue("taxa_iva", v)} disabled={isPending}>
                  <SelectTrigger className="h-10"><SelectValue placeholder="Selecione" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">0% — Isento</SelectItem>
                    <SelectItem value="5">5% — Reduzido</SelectItem>
                    <SelectItem value="14">14% — Normal</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2 border-b pb-2">
              <Factory className="w-4 h-4 text-violet-600" />
              Stock e Localização
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="quantity" className="text-xs font-medium text-gray-600">Quantidade *</Label>
                <Input
                  id="quantity"
                  type="number"
                  step="1"
                  placeholder="0"
                  className={`h-10 ${errors.quantity ? "border-red-500" : ""}`}
                  {...register("quantity")}
                  disabled={isPending}
                />
                {errors.quantity && (
                  <p className="text-red-500 text-xs flex items-center gap-1">
                    <X className="w-3 h-3" />{errors.quantity.message}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-gray-600">Unidade</Label>
                <Select value={watch("unidade") || "UN"} onValueChange={(v) => setValue("unidade", v)} disabled={isPending}>
                  <SelectTrigger className="h-10"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {UNIDADES.map((u) => (<SelectItem key={u.value} value={u.value}>{u.label}</SelectItem>))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-gray-600">Local</Label>
                <Select value={watch("local") || "LOJA"} onValueChange={(v) => setValue("local", v)} disabled={isPending}>
                  <SelectTrigger className="h-10"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {LOCAIS.map((l) => (<SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="date_validade" className="text-xs font-medium text-gray-600 flex items-center gap-1">
                  <Calendar className="w-3 h-3" /> Data de Validade *
                </Label>
                <Input
                  id="date_validade"
                  type="date"
                  className={`h-10 ${errors.date_validade ? "border-red-500" : ""}`}
                  {...register("date_validade", {
                    valueAsDate: true,
                    setValueAs: (v) => (v ? new Date(v) : new Date()),
                  })}
                  disabled={isPending}
                  min={new Date().toISOString().split("T")[0]}
                />
                {errors.date_validade && (
                  <p className="text-red-500 text-xs flex items-center gap-1">
                    <X className="w-3 h-3" />{errors.date_validade.message}
                  </p>
                )}
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label className="text-xs font-medium text-gray-600 flex items-center gap-1">
                  <MapPin className="w-3 h-3" /> Data de Fabrico
                </Label>
                <Input type="date" {...register("data_fabrico")} className="h-10" disabled={isPending} />
              </div>
            </div>
          </div>

          <DialogFooter className="mt-6 gap-3 flex-col-reverse sm:flex-row sm:justify-end">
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
                <><LoaderCircle className="w-4 h-4 mr-2 animate-spin" /> Cadastrando...</>
              ) : (
                <><Package className="w-4 h-4 mr-2" /> Cadastrar Produto</>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};