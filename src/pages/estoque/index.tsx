import { ModalCreateProductEstoqueEKO } from "@/components/modal-estoque";
import { Pagination } from "@/components/pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Card, CardContent, CardFooter, CardHeader, CardTitle,
} from "@/components/ui/card";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  AlertDialog, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import type { CreateProductFormValues, IProduct } from "@/interfaces/routes/product";
import { estoqueRoutes } from "@/modules/services/api/estoque";
import { addProductRoutes } from "@/modules/services/api/product/add";
import { useAuthStore } from "@/modules/services/store/auth-store";
import { queryClient } from "@/query-provider";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  PencilIcon, PlusCircle, Printer, Trash2, Package, AlertTriangle,
  CheckCircle2, XCircle, Search, Calendar, DollarSign,
  TrendingUp, TrendingDown, Warehouse, LoaderCircle, ArrowRightLeft,
  PackagePlus, X, Barcode, Tag, Percent, MapPin, Factory,
} from "lucide-react";
import { useRef, useState, useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { productRoutes } from "@/modules/services/api/product";
import { CategoriaSelect } from "@/components/categoria-select";

type CreateEstoqueFormValues = {
  id_estoque?: string;
  name: string;
  category?: string;
  categoriaId?: string;
  price: string;
  preco_compra?: string;
  quantity: string;
  date_validate?: string;
  user_id?: string;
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
};

type EstoqueType = {
  id_estoque: string;
  name: string;
  category?: string;
  categoriaId?: string;
  price: string;
  preco_compra?: string;
  quantity: string;
  date_validate: string;
  created_at: string;
  updated_at: string;
  user_id?: string;
  estado: string;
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
};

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

export const Estoque = () => {
  const printRef = useRef<HTMLDivElement>(null);
  const { user } = useAuthStore();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isModalProductOpen, setIsModalProductOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<EstoqueType | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [, setEstoqueToEdit] = useState<EstoqueType | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterLocal, setFilterLocal] = useState<string>("todos");
  const [filterUnidade, setFilterUnidade] = useState<string>("todos");

  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 5;

  const [isQuantityModalOpen, setIsQuantityModalOpen] = useState(false);
  const [productToAdd, setProductToAdd] = useState<EstoqueType | null>(null);
  const [selectedQuantity, setSelectedQuantity] = useState<string>("");
  const [isAddingToStore, setIsAddingToStore] = useState(false);
  const [quantityError, setQuantityError] = useState<string>("");

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isBulkDeleteModalOpen, setIsBulkDeleteModalOpen] = useState(false);
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);

  const isProcessingRef = useRef(false);

  const schemas = z.object({
    id_estoque: z.string().uuid().optional(),
    name: z.string().min(3, "Nome deve ter pelo menos 3 caracteres"),
    category: z.string().min(1, "Categoria é obrigatória"),
    categoriaId: z.string().min(1, "Sem uma categoria"),
    preco_compra: z.string().optional(),
    price: z.string().min(1, "Preço é obrigatório"),
    quantity: z.string().min(1, "Quantidade é obrigatória"),
    date_validate: z.string().min(1, "Data de validade é obrigatória"),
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

  const role = user?.role;

  const {
    register, handleSubmit, formState: { errors }, setValue, control, watch,
  } = useForm<CreateProductFormValues>({
    resolver: zodResolver(schemas),
  });

  const precoCompraWatch = watch("preco_compra");
  const precoVendaWatch = watch("price");

  const percentGanhoCalculado = useMemo(() => {
    const compra = parseFloat(String(precoCompraWatch || "0")) || 0;
    const venda = parseFloat(String(precoVendaWatch || "0")) || 0;
    if (compra <= 0 || venda <= 0) return 0;
    return ((venda - compra) / compra) * 100;
  }, [precoCompraWatch, precoVendaWatch]);

  const { data: estoque } = useQuery({
    queryKey: ["estoque"],
    queryFn: async () => {
      const response = await estoqueRoutes.getAll();
      return response;
    },
    refetchInterval: 3000,
  });

  const handleRegisterProduct = () => {
    setIsModalProductOpen(true);
  };

  function mapEstoqueToProduct(estoque: EstoqueType, quantity?: string): IProduct {
    const expired = new Date(estoque.date_validate) < new Date();
    return {
      id_product: estoque.id_estoque,
      name_product: estoque.name,
      category: estoque.category ?? "",
      categoriaId: estoque.categoriaId,
      preco_compra: estoque.preco_compra ?? undefined,
      price: String(estoque.price),
      quantity: quantity || estoque.quantity,
      user_id: estoque.user_id ?? "",
      date_validate: new Date(estoque.date_validate),
      estado: expired ? "EXPIRADO" : "VENDENDO",
      created_at: estoque.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
  }

  const handleDeleteClick = (product: EstoqueType) => {
    setProductToDelete(product);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!productToDelete) return;
    setIsDeleting(true);
    try {
      await estoqueRoutes.deleteProduct(productToDelete.id_estoque);
      toast.success(`Produto ${productToDelete.name} eliminado com sucesso!`);
      queryClient.invalidateQueries({ queryKey: ["estoque"] });
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(productToDelete.id_estoque);
        return next;
      });
    } catch (error: any) {
      const message = error?.response?.data?.error || "Erro desconhecido";
      toast.error(message);
    } finally {
      setIsDeleting(false);
      setIsDeleteModalOpen(false);
      setProductToDelete(null);
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = (ids: string[]) => {
    setSelectedIds((prev) => {
      const allSelected = ids.every((id) => prev.has(id));
      const next = new Set(prev);
      if (allSelected) ids.forEach((id) => next.delete(id));
      else ids.forEach((id) => next.add(id));
      return next;
    });
  };

  const clearSelection = () => setSelectedIds(new Set());

  const handleBulkDeleteClick = () => {
    if (selectedIds.size === 0) return;
    setIsBulkDeleteModalOpen(true);
  };

  const handleConfirmBulkDelete = async () => {
    if (selectedIds.size === 0) return;
    setIsBulkDeleting(true);
    const idsArray = Array.from(selectedIds);
    try {
      const results = await Promise.allSettled(
        idsArray.map((id) => estoqueRoutes.deleteProduct(id))
      );
      const succeeded = results.filter((r) => r.status === "fulfilled").length;
      const failed = results.filter((r) => r.status === "rejected").length;
      if (succeeded > 0) queryClient.invalidateQueries({ queryKey: ["estoque"] });
      if (failed === 0) toast.success(`${succeeded} produto(s) eliminado(s) com sucesso!`);
      else if (succeeded === 0) toast.error(`Nenhum produto foi eliminado. ${failed} falha(s).`);
      else toast.warning(`${succeeded} eliminado(s), ${failed} falha(s).`);
      setSelectedIds(new Set());
      setIsBulkDeleteModalOpen(false);
    } catch (error) {
      console.error("[BulkDelete][Estoque] Erro inesperado:", error);
      toast.error("Erro inesperado ao eliminar produtos!");
    } finally {
      setIsBulkDeleting(false);
    }
  };

  const handleOpenQuantityModal = (s: EstoqueType) => {
    setProductToAdd(s);
    setSelectedQuantity("");
    setQuantityError("");
    setIsQuantityModalOpen(true);
  };

  const handleConfirmAddToStore = async () => {
    if (isProcessingRef.current) return;
    if (!productToAdd) return;
    const qty = parseInt(selectedQuantity);
    const maxQty = parseInt(productToAdd.quantity);
    if (!selectedQuantity || isNaN(qty)) {
      setQuantityError("Por favor, insira uma quantidade válida.");
      return;
    }
    if (qty <= 0) {
      setQuantityError("A quantidade deve ser maior que zero.");
      return;
    }
    if (qty > maxQty) {
      setQuantityError(`Quantidade máxima disponível: ${maxQty}`);
      return;
    }
    isProcessingRef.current = true;
    setIsAddingToStore(true);
    try {
      const product = mapEstoqueToProduct(productToAdd, String(qty));
      try {
        await addProductRoutes.AddProduct(product);
        toast.success(`${qty} unidade(s) de "${productToAdd.name}" adicionada(s) à loja!`);
      } catch (error: any) {
        if (error?.response?.status === 409 || error?.status === 409) {
          const produtosLoja = await productRoutes.getAll();
          const produtoExistente = produtosLoja?.find(
            (p: any) => p.name_product?.toLowerCase().trim() === productToAdd.name.toLowerCase().trim()
          );
          if (!produtoExistente) throw new Error("Produto existe na loja mas não foi encontrado ao somar.");
          const novaQtdLoja = parseInt(produtoExistente.quantity) + qty;
          const validateDate = produtoExistente.date_validate ? new Date(produtoExistente.date_validate) : new Date();
          const isExpired = validateDate < new Date();
          await productRoutes.updateProduct(produtoExistente.id_product, {
            name_product: produtoExistente.name_product,
            category: produtoExistente.category,
            categoriaId: produtoExistente.categoriaId || productToAdd.categoriaId || "",
            preco_compra: produtoExistente.preco_compra || productToAdd.preco_compra || "0",
            price: produtoExistente.price,
            quantity: String(novaQtdLoja),
            date_validate: validateDate.toISOString(),
            estado: isExpired ? "EXPIRADO" : "NAO_VENDIDO",
            user_id: produtoExistente.user_id || user?.id_user || "",
          } as any);
          toast.success(`+${qty} unidade(s) de "${productToAdd.name}" adicionada(s) à loja!`, {
            description: `Nova quantidade na loja: ${novaQtdLoja} un.`,
          });
        } else {
          throw error;
        }
      }
      if (qty === maxQty) {
        await estoqueRoutes.deleteProduct(productToAdd.id_estoque);
        toast.success(`Estoque de "${productToAdd.name}" zerado!`);
        setSelectedIds((prev) => {
          const next = new Set(prev);
          next.delete(productToAdd.id_estoque);
          return next;
        });
      } else {
        const newQuantity = maxQty - qty;
        await estoqueRoutes.updateProduct(productToAdd.id_estoque, {
          name: productToAdd.name,
          category: productToAdd.category || "Sem Categoria",
          categoriaId: productToAdd.categoriaId || "",
          preco_compra: productToAdd.preco_compra || "0",
          price: productToAdd.price,
          quantity: String(newQuantity),
          date_validate: new Date(productToAdd.date_validate).toISOString(),
          user_id: productToAdd.user_id || user?.id_user || "",
        } as any);
        toast.info(`Restam ${newQuantity} unidade(s) de "${productToAdd.name}" no estoque.`);
      }
      await queryClient.invalidateQueries({ queryKey: ["estoque"] });
      await queryClient.invalidateQueries({ queryKey: ["getAllProducts"] });
      setIsQuantityModalOpen(false);
      setProductToAdd(null);
      setSelectedQuantity("");
    } catch (error: any) {
      console.error("Erro ao processar transferência:", error);
      let errorMessage = "Erro ao transferir produto para a loja.";
      if (error?.response?.data?.message) errorMessage = error.response.data.message;
      else if (error?.response?.data?.error) errorMessage = error.response.data.error;
      else if (error?.message) errorMessage = error.message;
      toast.error(errorMessage);
    } finally {
      setIsAddingToStore(false);
      setTimeout(() => { isProcessingRef.current = false; }, 500);
    }
  };

  const handleAddAllToStore = () => {
    if (!productToAdd) return;
    setSelectedQuantity(productToAdd.quantity);
    setQuantityError("");
  };

  const totalEntrada = estoque?.reduce((acc: number, s: EstoqueType) => {
    const price = Number(s.price) || 0;
    const quantity = Number(s.quantity) || 0;
    return acc + price * quantity;
  }, 0) ?? 0;

  const totalSaida = estoque?.reduce((acc: number, s: EstoqueType) => {
    const price = Number(s.price) || 0;
    return acc + price;
  }, 0) ?? 0;

  const total = totalEntrada + totalSaida;

  const filteredEstoque = estoque?.filter((e: EstoqueType) => {
    const matchesSearch =
      e.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.category?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.codigo_barra?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.codigo_interno?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesLocal = filterLocal === "todos" || e.local === filterLocal;
    const matchesUnidade = filterUnidade === "todos" || e.unidade === filterUnidade;
    return matchesSearch && matchesLocal && matchesUnidade;
  });

  const totalPages = Math.ceil((filteredEstoque?.length || 0) / ITEMS_PER_PAGE);
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages || 1);
  const startIndex = (safeCurrentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = Math.min(startIndex + ITEMS_PER_PAGE, filteredEstoque?.length || 0);
  const paginatedEstoque = filteredEstoque?.slice(startIndex, endIndex);

  const currentPageIds = useMemo(
    () => (paginatedEstoque ?? []).map((e: EstoqueType) => e.id_estoque),
    [paginatedEstoque]
  );

  const allOnPageSelected =
    currentPageIds.length > 0 &&
    currentPageIds.every((id: any) => selectedIds.has(id));

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) setCurrentPage(page);
  };

  const totalProducts = estoque?.length || 0;
  const expiredProducts = estoque?.filter((e: EstoqueType) => new Date(e.date_validate) < new Date()).length || 0;
  const lowStockProducts = estoque?.filter((e: EstoqueType) => parseInt(e.quantity) < 10).length || 0;

  const onSubmit = async (data: CreateEstoqueFormValues) => {
    if (!data.id_estoque) {
      toast.error("ID do estoque não encontrado.");
      return;
    }
    const validateDate = data.date_validate ? new Date(data.date_validate) : null;
    const today = new Date();
    const isExpired = validateDate ? validateDate < today : false;
    const estoqueAtual = estoque?.find((e: EstoqueType) => e.id_estoque === data.id_estoque);
    const precoCompraFinal = data.preco_compra && data.preco_compra.trim() !== ""
      ? data.preco_compra
      : estoqueAtual?.preco_compra || "0";

    handleSaveEdit.mutate({
      id_estoque: data.id_estoque,
      name: data.name as string,
      category: data.category,
      categoriaId: data.categoriaId || estoqueAtual?.categoriaId || "",
      preco_compra: precoCompraFinal,
      price: data.price,
      quantity: data.quantity,
      date_validate: data.date_validate || (new Date().toISOString() as any),
      estado: isExpired ? "EXPIRADO" : "NAO_VENDIDO",
      user_id: data.user_id ?? "",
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
      percent_ganho: data.percent_ganho,
      taxa_iva: data.taxa_iva,
    } as any);
  };

  const handleEdit = (e: EstoqueType) => {
    setEstoqueToEdit(e);
    setValue("id_estoque", e.id_estoque);
    setValue("name", e.name);
    setValue("category", e.category ?? "Sem categoria");
    setValue("categoriaId", e.categoriaId ?? "");
    setValue("preco_compra", String(e.preco_compra ?? ""));
    setValue("price", e.price);
    setValue("quantity", e.quantity);
    setValue("date_validate", e.date_validate ? new Date(e.date_validate).toISOString().split("T")[0] : "");
    setValue("codigo_interno", e.codigo_interno ?? "");
    setValue("codigo_barra", e.codigo_barra ?? "");
    setValue("codigo_manual", e.codigo_manual ?? "");
    setValue("marca", e.marca ?? "");
    setValue("modelo", e.modelo ?? "");
    setValue("familia", e.familia ?? "");
    setValue("sub_familia", e.sub_familia ?? "");
    setValue("grupo", e.grupo ?? "");
    setValue("unidade", e.unidade ?? "UN");
    setValue("local", e.local ?? "LOJA");
    setValue("data_fabrico", e.data_fabrico ? new Date(e.data_fabrico).toISOString().split("T")[0] : "");
    setValue("percent_ganho", e.percent_ganho ?? "");
    setValue("taxa_iva", e.taxa_iva ?? "14");
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = useMutation({
    mutationFn: async (p: EstoqueType) => {
      const { id_estoque, ...data } = p;
      const safeDateValidate = (() => {
        try {
          const d = new Date(data.date_validate);
          return isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
        } catch { return new Date().toISOString(); }
      })();
      const payload = {
        name: data.name,
        category: data.category,
        categoriaId: data.categoriaId,
        preco_compra: data.preco_compra ?? "0",
        price: data.price,
        quantity: data.quantity,
        date_validate: safeDateValidate,
        user_id: data.user_id || "",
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
        percent_ganho: data.percent_ganho,
        taxa_iva: data.taxa_iva,
      };
      return await estoqueRoutes.updateProduct(id_estoque, payload as any);
    },
    onSuccess: async () => {
      toast.success("Produto editado com sucesso!");
      await queryClient.invalidateQueries();
      setIsEditModalOpen(false);
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.error ||
        error?.response?.data?.message ||
        "Erro ao editar produto e estoque";
      toast.error(message, { duration: 8000 });
    },
  });

  const handlePrint = () => {
    if (!estoque || estoque.length === 0) return;
    const total = estoque?.reduce((acc: number, e: EstoqueType) => {
      const price: number = parseFloat(e.price) || 0;
      const quantity: number = parseFloat(e.quantity) || 0;
      return acc + price * quantity;
    }, 0);
    const content = printRef.current?.innerHTML || "";
    const printWindow = window.open("", "", "width=1500, height=700");
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
          <title>Lista de Produtos Em Estoque</title>
          <style>
            body { font-family: Courier New,monospace; padding: 20px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 10px; font-size: 12px; }
            #acao { display:none; }
            th { background-color: #f8f9fa; font-weight: 600; }
            .total-container {
              margin-top: 30px; padding: 15px; background-color: #f8f9fa;
              border-radius: 8px; font-size: 16px; font-weight: bold; text-align: right;
            }
            h2 { color: #333; border-bottom: 2px solid #8b5cf6; padding-bottom: 10px; }
          </style>
          </head>
          <body>
          <h2>Lista de Produtos em Estoque</h2>
            ${content}
            <div class="total-container">
             Total Geral: ${total.toLocaleString("pt-PT", { style: "currency", currency: "AOA" })}
            </div>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.focus();
      printWindow.print();
      printWindow.close();
    }
  };

  const getStatusBadge = (dateValidate: string) => {
    const isExpired = new Date(dateValidate) < new Date();
    if (isExpired) {
      return (
        <Badge className="bg-red-100 text-red-700 hover:bg-red-100 border-0">
          <XCircle className="w-3 h-3 mr-1" /> Expirado
        </Badge>
      );
    }
    return (
      <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-0">
        <CheckCircle2 className="w-3 h-3 mr-1" /> Pronto para venda
      </Badge>
    );
  };

  const getStockBadge = (quantity: string) => {
    const qty = parseInt(quantity);
    if (qty === 0) return <Badge className="bg-gray-100 text-gray-700">Esgotado</Badge>;
    if (qty < 10) return <Badge className="bg-yellow-100 text-yellow-700">Baixo</Badge>;
    return <Badge className="bg-green-100 text-green-700">Normal</Badge>;
  };

  return (
    <div className="space-y-6 p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
            Estoque
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Gerencie todos os produtos em estoque
          </p>
        </div>
        {role === "ADMINISTRADOR" && (
          <div className="flex gap-2">
            <Button variant="outline" onClick={handlePrint} className="border-0 shadow-sm bg-white hover:bg-gray-50">
              <Printer className="w-4 h-4 mr-2" /> Imprimir
            </Button>
            <Button
              onClick={handleRegisterProduct}
              className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white shadow-lg shadow-violet-200"
            >
              <PlusCircle className="w-4 h-4 mr-2" /> Novo Produto
            </Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-0 shadow-sm bg-gradient-to-br from-white to-violet-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Total em Estoque</p>
                <p className="text-2xl font-bold text-violet-700">{totalProducts}</p>
              </div>
              <div className="p-2 bg-violet-100 rounded-lg">
                <Warehouse className="w-5 h-5 text-violet-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm bg-gradient-to-br from-white to-green-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Valor Total</p>
                <p className="text-2xl font-bold text-green-700">
                  {total.toLocaleString("pt-PT", { style: "currency", currency: "AOA", maximumFractionDigits: 0 })}
                </p>
              </div>
              <div className="p-2 bg-green-100 rounded-lg">
                <DollarSign className="w-5 h-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm bg-gradient-to-br from-white to-red-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Expirados</p>
                <p className="text-2xl font-bold text-red-700">{expiredProducts}</p>
              </div>
              <div className="p-2 bg-red-100 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm bg-gradient-to-br from-white to-yellow-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Estoque Baixo</p>
                <p className="text-2xl font-bold text-yellow-700">{lowStockProducts}</p>
              </div>
              <div className="p-2 bg-yellow-100 rounded-lg">
                <TrendingDown className="w-5 h-5 text-yellow-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {selectedIds.size > 0 && role === "ADMINISTRADOR" && (
        <div className="flex items-center justify-between gap-3 bg-violet-50 border-2 border-violet-200 rounded-lg p-3 shadow-sm">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-violet-600 text-white flex items-center justify-center text-sm font-bold">
              {selectedIds.size}
            </div>
            <span className="text-sm font-medium text-violet-900">
              {selectedIds.size === 1 ? "produto selecionado" : "produtos selecionados"}
            </span>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={clearSelection} className="border-violet-300 text-violet-700 hover:bg-violet-100">
              <X className="w-4 h-4 mr-1" /> Limpar seleção
            </Button>
            <Button size="sm" onClick={handleBulkDeleteClick} className="bg-red-600 hover:bg-red-700 text-white">
              <Trash2 className="w-4 h-4 mr-1" /> Eliminar {selectedIds.size} selecionado(s)
            </Button>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Pesquisar por nome, categoria, código de barra ou código interno..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 border-0 shadow-sm bg-white focus-visible:ring-violet-500"
          />
        </div>
        <Select value={filterLocal} onValueChange={setFilterLocal}>
          <SelectTrigger className="w-full sm:w-40 border-0 shadow-sm bg-white">
            <MapPin className="w-4 h-4 mr-2 text-gray-400" />
            <SelectValue placeholder="Local" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos os locais</SelectItem>
            {LOCAIS.map((l) => (
              <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterUnidade} onValueChange={setFilterUnidade}>
          <SelectTrigger className="w-full sm:w-40 border-0 shadow-sm bg-white">
            <Tag className="w-4 h-4 mr-2 text-gray-400" />
            <SelectValue placeholder="Unidade" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todas as unidades</SelectItem>
            {UNIDADES.map((u) => (
              <SelectItem key={u.value} value={u.value}>{u.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Card className="border-0 shadow-lg overflow-hidden">
        <CardContent className="p-0">
          <div ref={printRef}>
            <Table>
              <TableHeader className="bg-gray-50">
                <TableRow>
                  {role === "ADMINISTRADOR" && (
                    <TableHead className="w-12">
                      <Checkbox
                        checked={allOnPageSelected}
                        onCheckedChange={() => toggleSelectAll(currentPageIds)}
                        aria-label="Selecionar todos os produtos da página"
                      />
                    </TableHead>
                  )}
                  <TableHead className="text-xs font-semibold text-gray-600 w-16">Nº</TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600">Cód. Interno</TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600">Cód. Barra</TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600">Produto</TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600">Categoria</TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600">Marca</TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600">Modelo</TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600">Unidade</TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600">Local</TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600">Compra</TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600">Venda</TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600">IVA</TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600">Qtd</TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600">Estoque</TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600">Expiração</TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600">Status</TableHead>
                  {role === "ADMINISTRADOR" && (
                    <TableHead id="acao" className="text-xs font-semibold text-gray-600 text-right">Ações</TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {!paginatedEstoque || paginatedEstoque.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={role === "ADMINISTRADOR" ? 17 : 15} className="text-center py-12">
                      <div className="flex flex-col items-center text-gray-500">
                        <Package className="w-12 h-12 mb-3 opacity-20" />
                        <p className="text-sm">
                          {searchTerm || filterLocal !== "todos" || filterUnidade !== "todos"
                            ? "Nenhum produto encontrado com os filtros aplicados"
                            : "Nenhum produto em estoque"}
                        </p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedEstoque?.map((e: EstoqueType, index: number) => {
                    const isExpired = new Date(e.date_validate) < new Date();
                    const globalIndex = startIndex + index + 1;
                    const isSelected = selectedIds.has(e.id_estoque);
                    return (
                      <TableRow
                        key={e.id_estoque}
                        className={`transition-colors group ${isSelected ? "bg-violet-50 hover:bg-violet-100" : "hover:bg-gray-50"}`}
                      >
                        {role === "ADMINISTRADOR" && (
                          <TableCell>
                            <Checkbox
                              checked={isSelected}
                              onCheckedChange={() => toggleSelect(e.id_estoque)}
                              aria-label={`Selecionar ${e.name}`}
                            />
                          </TableCell>
                        )}
                        <TableCell className="font-medium text-gray-500">{globalIndex}</TableCell>
                        <TableCell className="font-mono text-xs text-gray-600">{e.codigo_interno || "-"}</TableCell>
                        <TableCell className="font-mono text-xs text-gray-600">{e.codigo_barra || "-"}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <span className="font-medium">{e.name}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="bg-gray-50">{e.category}</Badge>
                        </TableCell>
                        <TableCell className="text-sm text-gray-600">{e.marca || "-"}</TableCell>
                        <TableCell className="text-sm text-gray-600">{e.modelo || "-"}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-xs">{e.unidade || "UN"}</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1 text-xs text-gray-600">
                            <MapPin className="w-3 h-3" />
                            {e.local || "LOJA"}
                          </div>
                        </TableCell>
                        <TableCell className="font-medium text-orange-600">
                          {e.preco_compra ? parseFloat(e.preco_compra).toLocaleString("pt-PT", { style: "currency", currency: "AOA" }) : "-"}
                        </TableCell>
                        <TableCell className="font-medium text-green-700">
                          {parseFloat(e.price).toLocaleString("pt-PT", { style: "currency", currency: "AOA" })}
                        </TableCell>
                        <TableCell className="text-sm text-gray-600">{e.taxa_iva || "14"}%</TableCell>
                        <TableCell><span className="font-medium">{e.quantity}</span></TableCell>
                        <TableCell>{getStockBadge(e.quantity)}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1 text-sm text-gray-600">
                            <Calendar className="w-3 h-3" />
                            {new Date(e.date_validate).toLocaleDateString("pt-PT")}
                          </div>
                        </TableCell>
                        <TableCell>{getStatusBadge(e.date_validate.toString())}</TableCell>
                        {role === "ADMINISTRADOR" && (
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
                              <Button onClick={() => handleEdit(e)} title={`Editar ${e.name}`} className="h-8 w-8 bg-transparent hover:bg-yellow-100 shadow-none p-0">
                                <PencilIcon className="w-4 h-4 text-yellow-600" />
                              </Button>
                              <Button onClick={() => handleDeleteClick(e)} title={`Eliminar ${e.name}`} className="h-8 w-8 bg-transparent hover:bg-red-100 shadow-none p-0">
                                <Trash2 className="w-4 h-4 text-red-600" />
                              </Button>
                              {!isExpired && (
                                <Button type="button" title="Adicionar à loja" onClick={() => handleOpenQuantityModal(e)} className="h-8 w-8 bg-transparent hover:bg-green-100 shadow-none p-0">
                                  <PackagePlus className="w-4 h-4 text-green-600" />
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        )}
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
        <CardFooter className="border-t bg-gray-50 px-6 py-3">
          <Pagination currentPage={safeCurrentPage} totalPages={totalPages || 1} onPageChange={handlePageChange} />
        </CardFooter>
      </Card>

      <Dialog open={isQuantityModalOpen} onOpenChange={setIsQuantityModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl">
              <ArrowRightLeft className="w-5 h-5 text-green-600" />
              Transferir para Loja
            </DialogTitle>
            <DialogDescription className="text-sm text-gray-600">
              Defina a quantidade do produto <strong className="text-violet-700">{productToAdd?.name}</strong> que deseja enviar para a loja.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="bg-gray-50 rounded-lg p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Preço unitário:</span>
                <span className="font-semibold">
                  {parseFloat(productToAdd?.price || "0").toLocaleString("pt-PT", { style: "currency", currency: "AOA" })}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Disponível em estoque:</span>
                <span className="font-semibold text-violet-700">{productToAdd?.quantity} unidade(s)</span>
              </div>
              {selectedQuantity && !isNaN(parseInt(selectedQuantity)) && (
                <div className="flex justify-between text-sm pt-2 border-t border-gray-200">
                  <span className="text-gray-600">Total a transferir:</span>
                  <span className="font-semibold text-green-600">
                    {(parseFloat(productToAdd?.price || "0") * parseInt(selectedQuantity)).toLocaleString("pt-PT", { style: "currency", currency: "AOA" })}
                  </span>
                </div>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="quantity" className="text-sm font-medium">Quantidade a transferir</Label>
              <div className="relative">
                <Input
                  id="quantity"
                  type="number"
                  min="1"
                  max={productToAdd?.quantity}
                  placeholder="Digite a quantidade..."
                  value={selectedQuantity}
                  onChange={(e) => { setSelectedQuantity(e.target.value); setQuantityError(""); }}
                  className={`pr-20 focus-visible:ring-violet-500 ${quantityError ? "border-red-500" : ""}`}
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">
                  / {productToAdd?.quantity || 0} un.
                </span>
              </div>
              {quantityError && (
                <p className="text-xs text-red-500 flex items-center gap-1">
                  <XCircle className="w-3 h-3" /> {quantityError}
                </p>
              )}
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={handleAddAllToStore}
              className="w-full border-green-200 text-green-700 hover:bg-green-50 hover:text-green-800"
            >
              <CheckCircle2 className="w-4 h-4 mr-2" />
              Transferir TUDO ({productToAdd?.quantity} unidade{parseInt(productToAdd?.quantity || "0") > 1 ? "s" : ""})
            </Button>
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => { setIsQuantityModalOpen(false); setProductToAdd(null); setSelectedQuantity(""); setQuantityError(""); }}
              disabled={isAddingToStore}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              onClick={handleConfirmAddToStore}
              disabled={isAddingToStore || !selectedQuantity}
              className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white shadow-lg shadow-green-200"
            >
              {isAddingToStore ? (
                <><LoaderCircle className="w-4 h-4 mr-2 animate-spin" /> Transferindo...</>
              ) : (
                <><ArrowRightLeft className="w-4 h-4 mr-2" /> Confirmar Transferência</>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <div className="flex items-center justify-center mb-4">
              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
            </div>
            <AlertDialogTitle className="text-xl text-center">Eliminar Produto</AlertDialogTitle>
            <AlertDialogDescription className="text-center">
              Tem certeza que deseja eliminar o produto <strong className="text-red-600">{productToDelete?.name}</strong>?
              <br />
              <span className="text-xs text-gray-500 mt-2 block">
                Esta ação não pode ser desfeita e o produto será removido permanentemente do estoque.
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex flex-col sm:flex-row gap-2 mt-4">
            <AlertDialogCancel className="flex-1" disabled={isDeleting}>Cancelar</AlertDialogCancel>
            <Button onClick={handleConfirmDelete} disabled={isDeleting} className="flex-1 bg-red-600 hover:bg-red-700 text-white">
              {isDeleting ? (<><LoaderCircle className="w-4 h-4 mr-2 animate-spin" /> A eliminar...</>) : (<><Trash2 className="w-4 h-4 mr-2" /> Sim, eliminar</>)}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={isBulkDeleteModalOpen} onOpenChange={setIsBulkDeleteModalOpen}>
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <div className="flex items-center justify-center mb-4">
              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
            </div>
            <AlertDialogTitle className="text-xl text-center">Eliminar {selectedIds.size} produto(s)</AlertDialogTitle>
            <AlertDialogDescription className="text-center">
              Tem certeza que deseja eliminar <strong className="text-red-600">{selectedIds.size} produto(s)</strong> selecionado(s)?
              <br />
              <span className="text-xs text-gray-500 mt-2 block">
                Esta ação não pode ser desfeita. Todos os produtos selecionados serão removidos permanentemente.
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="max-h-40 overflow-y-auto rounded-lg border bg-gray-50 p-3 my-2">
            <p className="text-xs font-medium text-gray-500 mb-2">Produtos a eliminar:</p>
            <ul className="space-y-1">
              {Array.from(selectedIds).slice(0, 10).map((id) => {
                const product = estoque?.find((p: EstoqueType) => p.id_estoque === id);
                if (!product) return null;
                return (
                  <li key={id} className="text-xs text-gray-700 flex items-center gap-2">
                    <Trash2 className="w-3 h-3 text-red-500 flex-shrink-0" />
                    <span className="truncate">{product.name}</span>
                  </li>
                );
              })}
              {selectedIds.size > 10 && (
                <li className="text-xs text-gray-500 italic">+ {selectedIds.size - 10} outro(s)...</li>
              )}
            </ul>
          </div>
          <AlertDialogFooter className="flex flex-col sm:flex-row gap-2 mt-4">
            <AlertDialogCancel className="flex-1" disabled={isBulkDeleting}>Cancelar</AlertDialogCancel>
            <Button onClick={handleConfirmBulkDelete} disabled={isBulkDeleting} className="flex-1 bg-red-600 hover:bg-red-700 text-white">
              {isBulkDeleting ? (<><LoaderCircle className="w-4 h-4 mr-2 animate-spin" /> A eliminar...</>) : (<><Trash2 className="w-4 h-4 mr-2" /> Sim, eliminar {selectedIds.size}</>)}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {role === "ADMINISTRADOR" && (
        <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-violet-50">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-violet-600" />
              Resumo Financeiro
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <p className="text-sm text-gray-600">Total de Produtos</p>
                <p className="text-2xl font-bold text-violet-700">{estoque?.length || 0}</p>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-gray-600">Entradas (valor total)</p>
                <p className="text-2xl font-bold text-green-600">
                  {totalEntrada.toLocaleString("pt-PT", { style: "currency", currency: "AOA" })}
                </p>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-gray-600">Saídas (preço unitário)</p>
                <p className="text-2xl font-bold text-blue-600">
                  {totalSaida.toLocaleString("pt-PT", { style: "currency", currency: "AOA" })}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {isModalProductOpen && (
        <ModalCreateProductEstoqueEKO open onClose={() => setIsModalProductOpen(false)} />
      )}

      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="sm:max-w-[720px] p-0 overflow-hidden max-h-[90vh] overflow-y-auto">
          <div className="bg-gradient-to-r from-violet-600 to-purple-600 px-6 py-5 sticky top-0 z-10">
            <DialogHeader className="p-0">
              <DialogTitle className="flex items-center gap-2 text-white text-xl">
                <PencilIcon className="w-5 h-5" />
                Editar Produto do Estoque
              </DialogTitle>
              <DialogDescription className="text-white/80 text-sm mt-1">
                Atualize os dados do produto no estoque
              </DialogDescription>
            </DialogHeader>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="px-6 py-5 space-y-5">
            <input type="hidden" {...register("id_estoque")} />

            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2 border-b pb-2">
                <Barcode className="w-4 h-4 text-violet-600" />
                Identificação
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-gray-600">Cód. Interno</Label>
                  <Input {...register("codigo_interno")} placeholder="Ex: 0001" className="h-10" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-gray-600">Cód. Barra</Label>
                  <Input {...register("codigo_barra")} placeholder="EAN-13" className="h-10" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-gray-600">Cód. Manual</Label>
                  <Input {...register("codigo_manual")} placeholder="Ex: 28" className="h-10" />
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
                  <Label className="text-xs font-medium text-gray-600">Designação *</Label>
                  <Input {...register("name")} placeholder="Ex: Arroz Integral 1kg" className={`h-10 ${errors.name ? "border-red-500" : ""}`} />
                  {errors.name && <p className="text-red-500 text-xs flex items-center gap-1"><X className="w-3 h-3" />{errors.name.message}</p>}
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label className="text-xs font-medium text-gray-600">Categoria *</Label>
                  <Controller
                    control={control}
                    name="categoriaId"
                    render={({ field }) => (
                      <CategoriaSelect
                        value={field.value}
                        onChange={(id, nome) => { field.onChange(id); setValue("category", nome); }}
                        className={`h-10 ${errors.categoriaId ? "border-red-500" : ""}`}
                        placeholder="Selecione a categoria"
                      />
                    )}
                  />
                  {errors.categoriaId && <p className="text-red-500 text-xs flex items-center gap-1"><X className="w-3 h-3" />{errors.categoriaId.message}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-gray-600">Marca</Label>
                  <Input {...register("marca")} placeholder="Ex: Diferenciado" className="h-10" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-gray-600">Modelo</Label>
                  <Input {...register("modelo")} placeholder="Ex: Diferenciado" className="h-10" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-gray-600">Família</Label>
                  <Input {...register("familia")} placeholder="Ex: Produtos" className="h-10" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-gray-600">Sub Família</Label>
                  <Input {...register("sub_familia")} placeholder="Ex: Bebidas" className="h-10" />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label className="text-xs font-medium text-gray-600">Grupo</Label>
                  <Input {...register("grupo")} placeholder="Ex: Diferenciado" className="h-10" />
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
                  <Label className="text-xs font-medium text-gray-600">Preço Compra (Kz)</Label>
                  <Input type="number" step="0.01" placeholder="0,00" {...register("preco_compra")} className={`h-10 ${errors.preco_compra ? "border-red-500" : ""}`} />
                  {errors.preco_compra && <p className="text-red-500 text-xs flex items-center gap-1"><X className="w-3 h-3" />{errors.preco_compra.message}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-gray-600">Preço Venda (Kz) *</Label>
                  <Input type="number" step="0.01" placeholder="0,00" {...register("price")} className={`h-10 ${errors.price ? "border-red-500" : ""}`} />
                  {errors.price && <p className="text-red-500 text-xs flex items-center gap-1"><X className="w-3 h-3" />{errors.price.message}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-gray-600 flex items-center gap-1">
                    <Percent className="w-3 h-3" /> Percent. Ganho
                  </Label>
                  <Input value={percentGanhoCalculado.toFixed(2)} readOnly className="h-10 bg-gray-50 text-gray-500" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-gray-600">Taxa IVA (%)</Label>
                  <Select value={watch("taxa_iva") || "14"} onValueChange={(v) => setValue("taxa_iva", v)}>
                    <SelectTrigger className="h-10">
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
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
                  <Label className="text-xs font-medium text-gray-600">Quantidade *</Label>
                  <Input type="number" step="1" placeholder="0" {...register("quantity")} className={`h-10 ${errors.quantity ? "border-red-500" : ""}`} />
                  {errors.quantity && <p className="text-red-500 text-xs flex items-center gap-1"><X className="w-3 h-3" />{errors.quantity.message}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-gray-600">Unidade</Label>
                  <Select value={watch("unidade") || "UN"} onValueChange={(v) => setValue("unidade", v)}>
                    <SelectTrigger className="h-10"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {UNIDADES.map((u) => (<SelectItem key={u.value} value={u.value}>{u.label}</SelectItem>))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-gray-600">Local</Label>
                  <Select value={watch("local") || "LOJA"} onValueChange={(v) => setValue("local", v)}>
                    <SelectTrigger className="h-10"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {LOCAIS.map((l) => (<SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-gray-600">Data de Validade *</Label>
                  <Input type="date" {...register("date_validate")} className={`h-10 ${errors.date_validate ? "border-red-500" : ""}`} />
                  {errors.date_validate && <p className="text-red-500 text-xs flex items-center gap-1"><X className="w-3 h-3" />{errors.date_validate.message}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-gray-600">Data de Fabrico</Label>
                  <Input type="date" {...register("data_fabrico")} className="h-10" />
                </div>
              </div>
            </div>

            <div className="bg-violet-50 border border-violet-200 rounded-lg p-3">
              <p className="text-xs text-violet-700 flex items-center gap-2">
                <AlertTriangle className="w-3 h-3 flex-shrink-0" />
                <span>
                  <strong>Atenção:</strong> Certifique-se que a data de validade está correta. Alterações no preço de compra afetam o cálculo de lucro.
                </span>
              </p>
            </div>

            <DialogFooter className="mt-6 gap-3 flex-col-reverse sm:flex-row sm:justify-end">
              <Button type="button" variant="outline" onClick={() => setIsEditModalOpen(false)} disabled={handleSaveEdit.isPending} className="w-full sm:w-auto border-gray-300 hover:bg-gray-50">
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={handleSaveEdit.isPending}
                className="w-full sm:w-auto bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white shadow-md hover:shadow-lg transition-all duration-200"
              >
                {handleSaveEdit.isPending ? (
                  <><LoaderCircle className="w-4 h-4 mr-2 animate-spin" /> Salvando...</>
                ) : (
                  <><PencilIcon className="w-4 h-4 mr-2" /> Salvar Alterações</>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};