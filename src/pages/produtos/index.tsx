import { ModalCreateProductEKO } from "@/components/modal-product";
import { Pagination } from "@/components/pagination";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type {
  CreateProductFormValues,
  Product,
  ProductTotal,
} from "@/interfaces/routes/product";
import { schema } from "@/lib/schema";
import { productRoutes } from "@/modules/services/api/product";
import { useAuthStore } from "@/modules/services/store/auth-store";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Eye,
  PencilIcon,
  PlusCircle,
  Printer,
  Trash2,
  Package,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Search,
  Calendar,
  Clock,
  DollarSign,
  Box,
  TrendingDown,
} from "lucide-react";
import {
  // useCallback,
  useRef,
  useState,
} from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
// import { toastPromiseConfig } from "@/components/config/toast";
// import { api } from "@/modules/services/api/axios";

export const Produtos = () => {
  const queryClient = useQueryClient();
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const printRef = useRef<HTMLDivElement>(null);
  const [isModalProductOpen, setIsModalProductOpen] = useState(false);
  const [, setProductToEdit] = useState<Product | null>(null);
  const [isProductModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [products] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const { user } = useAuthStore();

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<CreateProductFormValues>({
    resolver: zodResolver(schema),
  });

  const { data: getAllProducts, isLoading } = useQuery({
    queryKey: ["getAllPoducts"],
    queryFn: async () => {
      const response = await productRoutes.getAll();
      return response;
    },
  });

  const handleRegisterProduct = () => {
    setIsModalProductOpen(true);
  };

  const handleDelete = async (pId: string) => {
    try {
      await productRoutes.deleteProduct(pId);
      toast.success("Produto eliminado com sucesso!");
      queryClient.invalidateQueries();
    } catch {
      toast.error("Erro ao eliminar produtos!");
    }
  };

  const role = user?.role.toUpperCase();

  // const handlePrint = useCallback(
  //   (pdf: File) => {
  //     toastPromiseConfig({
  //       fn: productRoutes.createProduct({
  //         name_product:
  //       })
  //     })

  //   if (!getAllProducts || getAllProducts.length === 0) return;

  //   const total = getAllProducts?.reduce((acc: number, p: ProductTotal) => {
  //     const price: number = parseFloat(p.price) || 0;
  //     const quantity: number = parseFloat(p.quantity) || 0;
  //     return acc + price * quantity;
  //   }, 0);

  //   const content = printRef.current?.innerHTML || "";
  //   const printWindow = window.open("EKO", "EKO", "width=1000,height=700");

  //   if (printWindow) {
  //     printWindow.document.write(`
  //     <html>
  //     <head>
  //     <title>Lista de Produtos</title>
  //     <style>
  //     body { font-family: Arial, sans-serif; padding: 20px; }
  //     table {
  //             width: 100%;
  //             border-collapse: collapse;
  //             margin-top: 20px;
  //           }
  //             th, td {
  //             border: 1px solid #ddd;
  //             padding: 10px;
  //             font-size: 12px;
  //             }
  //             #acao{
  //             display:none;
  //             }
  //             th {
  //             background-color: #f8f9fa;
  //             font-weight: 600;
  //             }
  //             .total-container {
  //               margin-top: 30px;
  //               padding: 15px;
  //               background-color: #f8f9fa;
  //               border-radius: 8px;
  //               font-size: 16px;
  //               font-weight: bold;
  //               text-align: right;
  //             }
  //             h2 {
  //               color: #333;
  //               border-bottom: 2px solid #8b5cf6;
  //               padding-bottom: 10px;
  //             }
  //     </style>
  //     </head>
  //      <body>
  //         <h2>Lista de Produtos</h2>
  //           ${content}
  //           <div class="total-container">
  //           Total Geral: ${total.toLocaleString("pt-PT", {
  //              style: "currency",
  //              currency: "AOA",
  //            })}
  //           </div>
  //         </body>
  //     </html>
  //     `);
  //     printWindow.document.close();
  //     printWindow.focus();
  //     printWindow.print();
  //     printWindow.close();
  //   }
  // };

  const handleEdit = (p: Product) => {
    setProductToEdit(p);
    setValue("id_product", p.id_product);
    setValue("name", p.name_product);
    setValue("price", p.price);
    setValue("quantity", p.quantity);
    setValue("category", p.category);
    setValue(
      "date_validate",
      p.date_validate
        ? new Date(p.date_validate).toISOString().split("T")[0]
        : "",
    );
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = useMutation({
    mutationFn: async (p: Product) => {
      const { id_product, ...data } = p;
      return await productRoutes.updateProduct(id_product, data);
    },
    onSuccess: async () => {
      toast.success("Produto editado com sucesso!");
      await queryClient.invalidateQueries();
      setIsEditModalOpen(false);
    },
    onError: (error) => {
      console.log(error);
      toast.error("Erro ao editar produto!");
    },
  });

  const onSubmit = async (data: CreateProductFormValues) => {
    const validateDate = new Date(data.date_validate);
    const today = new Date();
    const isExpired = validateDate < today;

    handleSaveEdit.mutate({
      id_product: data.id_product!,
      name_product: data.name,
      category: data.category,
      price: data.price,
      quantity: data.quantity,
      created_at: new Date().toISOString(),
      estado: isExpired ? "EXPIRADO" : "NAO_VENDIDO",
      updated_at: new Date().toISOString(),
      date_validate: data.date_validate,
      logo: null,
      user_id: "",
    });
  };

  const filteredProducts = getAllProducts?.filter(
    (p: Product) =>
      p.name_product.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.category.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const totalProducts = getAllProducts?.length || 0;
  const totalValue =
    getAllProducts?.reduce((acc: number, p: ProductTotal) => {
      return acc + (parseFloat(p.price) || 0) * (parseFloat(p.quantity) || 0);
    }, 0) || 0;
  const expiredProducts =
    getAllProducts?.filter(
      (p: Product) => new Date(p.date_validate) < new Date(),
    ).length || 0;
  const qty =
    getAllProducts?.reduce((acc: Record<string, number>, p: Product) => {
      acc[p.name_product] = (acc[p.name_product] || 0) + parseInt(p.quantity);
      return acc;
    }, {}) || {};
  const lowStockProducts =
    getAllProducts?.filter((p: Product) => parseInt(p.quantity) < 10).length ||
    0;

  if (qty === 0) {
    console.log("Todos os produtos estão esgotados");
  }

  const getStatusBadge = (dateValidate: string) => {
    const isExpired = new Date(dateValidate) < new Date();
    if (isExpired) {
      return (
        <Badge className="bg-red-100 text-red-700 hover:bg-red-100 border-0">
          <XCircle className="w-3 h-3 mr-1" />
          Expirado
        </Badge>
      );
    }
    return (
      <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-0">
        <CheckCircle2 className="w-3 h-3 mr-1" />
        Não Vendido
      </Badge>
    );
  };

  const getStockBadge = (quantity: string) => {
    const qty = parseInt(quantity);
    if (qty === 0) {
      return <Badge className="bg-gray-100 text-gray-700">Esgotado</Badge>;
    }
    if (qty < 10) {
      return <Badge className="bg-yellow-100 text-yellow-700">Baixo</Badge>;
    }
    return <Badge className="bg-green-100 text-green-700">Normal</Badge>;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-violet-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
            Produtos
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Gerencie o estoque e produtos do sistema
          </p>
        </div>
        {role === "ADMINISTRADOR" && (
          <div className="flex gap-2">
            <Button
              variant="outline"
              // onClick={handlePrint}
              className="border-0 shadow-sm bg-white hover:bg-gray-50"
            >
              <Printer className="w-4 h-4 mr-2" />
              Imprimir
            </Button>
            <Button
              onClick={handleRegisterProduct}
              className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white shadow-lg shadow-violet-200"
            >
              <PlusCircle className="w-4 h-4 mr-2" />
              Novo Produto
            </Button>
          </div>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-0 shadow-sm bg-gradient-to-br from-white to-violet-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Total de Produtos</p>
                <p className="text-2xl font-bold text-violet-700">
                  {totalProducts}
                </p>
              </div>
              <div className="p-2 bg-violet-100 rounded-lg">
                <Package className="w-5 h-5 text-violet-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-gradient-to-br from-white to-green-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Valor em Estoque</p>
                <p className="text-2xl font-bold text-green-700">
                  {totalValue.toLocaleString("pt-PT", {
                    style: "currency",
                    currency: "AOA",
                    maximumFractionDigits: 0,
                  })}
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
                <p className="text-xs text-gray-600">Produtos Expirados</p>
                <p className="text-2xl font-bold text-red-700">
                  {expiredProducts}
                </p>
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
                <p className="text-2xl font-bold text-yellow-700">
                  {lowStockProducts}
                </p>
              </div>
              <div className="p-2 bg-yellow-100 rounded-lg">
                <TrendingDown className="w-5 h-5 text-yellow-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input
          placeholder="Pesquisar produtos por nome ou categoria..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10 border-0 shadow-sm bg-white focus-visible:ring-violet-500"
        />
      </div>

      {/* Products Table */}
      <Card className="border-0 shadow-lg overflow-hidden">
        <CardContent className="p-0">
          <div ref={printRef}>
            <Table>
              <TableHeader className="bg-gray-50">
                <TableRow>
                  <TableHead className="text-xs font-semibold text-gray-600 w-16">
                    Nº
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600">
                    Produto
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600">
                    Categoria
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600">
                    Preço
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600">
                    Qtd
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600">
                    Estoque
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600">
                    Expiração
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600">
                    Status
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600">
                    Criação
                  </TableHead>
                  {role === "ADMINISTRADOR" && (
                    <TableHead
                      id="acao"
                      className="text-xs font-semibold text-gray-600 text-right"
                    >
                      Ações
                    </TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {!filteredProducts || filteredProducts.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={role === "ADMINISTRADOR" ? 10 : 9}
                      className="text-center py-12"
                    >
                      <div className="flex flex-col items-center text-gray-500">
                        <Package className="w-12 h-12 mb-3 opacity-20" />
                        <p className="text-sm">Nenhum produto encontrado</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredProducts
                    ?.filter((p: Product) => Number(p.quantity) > 0)
                    ?.map((p: Product, index: number) => (
                      <TableRow
                        key={p.id_product}
                        className="hover:bg-gray-50 transition-colors group"
                      >
                        <TableCell className="font-medium text-gray-500">
                          {(currentPage - 1) * itemsPerPage + index + 1}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="p-1.5 bg-violet-100 rounded-lg">
                              <Box className="w-4 h-4 text-violet-600" />
                            </div>
                            <span className="font-medium">
                              {p.name_product}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="bg-gray-50">
                            {p.category}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-medium">
                          {parseFloat(p.price).toLocaleString("pt-PT", {
                            style: "currency",
                            currency: "AOA",
                          })}
                        </TableCell>
                        <TableCell>
                          <span className="font-medium">{p.quantity}</span>
                        </TableCell>
                        <TableCell>{getStockBadge(p.quantity)}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1 text-sm text-gray-600">
                            <Calendar className="w-3 h-3" />
                            {new Date(p.date_validate).toLocaleDateString(
                              "pt-PT",
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          {getStatusBadge(new Date(p.date_validate).toString())}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1 text-sm text-gray-500">
                            <Clock className="w-3 h-3" />
                            {new Date(p.created_at).toLocaleDateString("pt-PT")}
                          </div>
                        </TableCell>
                        {role === "ADMINISTRADOR" && (
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
                              <Button
                                onClick={() => handleEdit(p)}
                                title={`Editar ${p.name_product}`}
                                className="h-8 w-8 bg-transparent hover:bg-yellow-100 shadow-none p-0"
                              >
                                <PencilIcon className="w-4 h-4 text-yellow-600" />
                              </Button>
                              <Button
                                onClick={() => handleDelete(p.id_product)}
                                title={`Eliminar ${p.name_product}`}
                                className="h-8 w-8 bg-transparent hover:bg-red-100 shadow-none p-0"
                              >
                                <Trash2 className="w-4 h-4 text-red-600" />
                              </Button>
                              <Button
                                title={`Ver detalhes de ${p.name_product}`}
                                className="h-8 w-8 bg-transparent hover:bg-violet-100 shadow-none p-0"
                              >
                                <Eye className="w-4 h-4 text-violet-600" />
                              </Button>
                            </div>
                          </TableCell>
                        )}
                      </TableRow>
                    ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
        <CardFooter className="border-t bg-gray-50 px-6 py-3">
          <Pagination
            currentPage={currentPage}
            totalPages={Math.ceil(
              (filteredProducts?.length || 0) / itemsPerPage,
            )}
            onPageChange={setCurrentPage}
          />
        </CardFooter>
      </Card>

      {/* Modal de Criar Produto */}
      {isModalProductOpen && (
        <ModalCreateProductEKO
          open
          onClose={() => setIsModalProductOpen(false)}
        />
      )}

      {/* Modal de Selecionar Produto (não usado) */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="w-5 h-5 text-violet-600" />
                Selecionar Produto
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Label>Escolha um produto</Label>
              <Select>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Selecione um produto" />
                </SelectTrigger>
                <SelectContent>
                  {products.map((p) => (
                    <SelectItem key={p.id_product} value={p.id_product}>
                      {p.name_product}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
            <CardFooter className="flex justify-end gap-2">
              <Button variant="outline">Cancelar</Button>
              <Button className="bg-gradient-to-r from-violet-600 to-purple-600">
                Selecionar
              </Button>
            </CardFooter>
          </Card>
        </div>
      )}

      {/* Modal de Editar Produto */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PencilIcon className="w-5 h-5 text-yellow-600" />
                Editar Produto
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Nome</Label>
                  <Input
                    {...register("name")}
                    className="focus-visible:ring-violet-500"
                  />
                  {errors.name && (
                    <p className="text-xs text-red-500">
                      {errors.name.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium">Preço</Label>
                  <Input
                    type="number"
                    step="0.01"
                    {...register("price")}
                    className="focus-visible:ring-violet-500"
                  />
                  {errors.price && (
                    <p className="text-xs text-red-500">
                      {errors.price.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium">Quantidade</Label>
                  <Input
                    type="number"
                    {...register("quantity")}
                    className="focus-visible:ring-violet-500"
                  />
                  {errors.quantity && (
                    <p className="text-xs text-red-500">
                      {errors.quantity.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium">Categoria</Label>
                  <Input
                    {...register("category")}
                    className="focus-visible:ring-violet-500"
                  />
                  {errors.category && (
                    <p className="text-xs text-red-500">
                      {errors.category.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium">
                    Data de Expiração
                  </Label>
                  <Input
                    type="date"
                    {...register("date_validate")}
                    className="focus-visible:ring-violet-500"
                  />
                  {errors.date_validate && (
                    <p className="text-xs text-red-500">
                      {errors.date_validate.message}
                    </p>
                  )}
                </div>

                <div className="flex justify-end gap-2 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsEditModalOpen(false)}
                  >
                    Cancelar
                  </Button>
                  <Button
                    type="submit"
                    className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700"
                    disabled={handleSaveEdit.isPending}
                  >
                    {handleSaveEdit.isPending
                      ? "Salvando..."
                      : "Salvar Alterações"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};
