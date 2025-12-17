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
import { Select, SelectItem } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { CreateProductFormValues, Product, ProductTotal } from "@/interfaces/routes/product";
import { schema } from "@/lib/schema";
import { productRoutes } from "@/modules/services/api/product";
import { useAuthStore } from "@/modules/services/store/auth-store";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, PencilIcon, PlusCircle, Printer, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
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
  const { user } = useAuthStore();

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<CreateProductFormValues>({
    resolver: zodResolver(schema),
  });

  const { data: getAllProducts } = useQuery({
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
      toast.success("Produto Elimindado com sucesso!");
      queryClient.invalidateQueries();
    } catch {
      toast.error("Erro ao eliminar produtos!");
    }
  };

  const role = user?.role.toUpperCase();

  const handlePrint = () => {
    if (!getAllProducts || getAllProducts.length === 0) return;

    const total = getAllProducts?.reduce((acc: number, p: ProductTotal) => {
      const price: number = parseFloat(p.price) || 0;
      const quantity: number = parseFloat(p.quantity) || 0;
      return acc + price * quantity;
    }, 0);

    const content = printRef.current?.innerHTML || "";
    const printWindow = window.open("EKO", "EKO", "width=1000,height=700");

    if (printWindow) {
      printWindow.document.write(`
      <html>
      <head>
      <title>Lista de Produtos</title>
      <style>
      table {
              width: 100%;
              border-collapse: collapse;
            }
              th, td {
              border: 1px solid black;
              padding: 8px;
              font-size: 12px;
              }
              #acao{
              display:none;
              }
              th {
              background-color: #f0f0f0;
              }
              .total-container {
                margin-top: 20px;
                font-size: 14px;
                font-weight: bold;
              }
      </style>
      </head>
       <body>
          <h2>Lista de Produtos</h2>
            ${content}
            <div class="total-container">
             Total Geral (Preco x Quantidade): ${total.toLocaleString("pt-PT", {
               style: "currency",
               currency: "AOA",
             })}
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
        : ""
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

  return (
    <>
      {role === "ADMINISTRADOR" && (
        <div className="flex gap-2 items-center justify-between">
          <Button
            className="font-thin bg-black text-white flex items-center justify-between"
            onClick={handlePrint}
          >
            <Printer />
            Imprimir
          </Button>

          <Button
            className="font-thin bg-black text-white flex items-center justify-between"
            onClick={handleRegisterProduct}
          >
            <PlusCircle />
            Cadastrar
          </Button>
        </div>
      )}

      <div ref={printRef}>
        <Table className="py-4 my-4 overflow-x-auto w-full">
          {!getAllProducts && getAllProducts?.length === 0 ? (
            <div className="text-center py-5 items-center flex justify-center m-auto text-red-500">
              Sem produtos cadastrados no momento!{" "}
            </div>
          ) : (
            <>
              <TableHeader className="font-bold">
                <TableRow className="font-bold">
                  <TableHead className="text-xs">Nº</TableHead>
                  <TableHead className="text-xs">Nome</TableHead>
                  <TableHead className="text-xs">Categoria</TableHead>
                  <TableHead className="text-xs">Preço</TableHead>
                  <TableHead className="w-[100px] text-xs">
                    Quantidade
                  </TableHead>
                  <TableHead className="w-[100px] text-xs">Expiração</TableHead>
                  <TableHead className="w-[100px] text-xs">Estado</TableHead>
                  <TableHead className="w-[100px] text-xs">Criação</TableHead>
                  <TableHead className="w-[100px] text-xs">
                    Atualização
                  </TableHead>
                  {role === "ADMINISTRADOR" && (
                    <TableHead id="acao" className="w-[100px] text-xs">
                      Acções
                    </TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody className="text-xs">
                {getAllProducts
                  ?.filter((p: Product) => Number(p.quantity) > 0)
                  ?.map((p: Product, index: number) => (
                    <TableRow key={p.id_product}>
                      <TableCell>
                        {(currentPage - 1) * itemsPerPage + index + 1}
                      </TableCell>
                      <TableCell>{p.name_product}</TableCell>
                      <TableCell>{p.category}</TableCell>
                      <TableCell>{p.price}</TableCell>
                      <TableCell>{p.quantity}</TableCell>
                      <TableCell>
                        {new Date(p.date_validate)
                          .toLocaleString("pt-PT")
                          ?.slice(0, 10)}
                      </TableCell>
                      <TableCell
                        className={`${
                          new Date(p.date_validate) < new Date() 
                            ? "font-semibold text-red-500"
                            : "text-black"
                        }`}
                      >
                        {new Date(p.date_validate) < new Date()
                          ? "EXPIRADO"
                          : "NAO_VENDIDO"}
                      </TableCell>
                      <TableCell>
                        {new Date(p.created_at)
                          .toLocaleString("pt-PT")
                          ?.slice(0, 10)}
                      </TableCell>
                      <TableCell>
                        {new Date(p.updated_at)
                          .toLocaleString("pt-PT")
                          ?.slice(0, 10)}
                      </TableCell>
                      {role === "ADMINISTRADOR" && (
                        <TableCell id="acao" className="flex gap-3">
                          <Button
                            onClick={() => handleEdit(p)}
                            title={`Editar ${p.name_product}`}
                            className="items-center bg-transparent border border-yellow-700 w-2 flex shadow-none"
                          >
                            <PencilIcon className="size-2 text-yellow-700" />
                          </Button>

                          <Button
                            onClick={() => handleDelete(p.id_product)}
                            title={`Eliminar ${p.name_product}`}
                            className="items-center bg-transparent border border-red-500 w-2 flex shadow-none"
                          >
                            <Trash2 className="size-2 text-red-500" />
                          </Button>

                          <Button
                            title={`Ver detalhes de ${p.name_product}`}
                            className="items-center bg-transparent border border-blue-700 w-2 flex shadow-none"
                          >
                            <Eye className="size-2 text-blue-700" />
                          </Button>
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
              </TableBody>
            </>
          )}
        </Table>
      </div>

      <Pagination
        currentPage={currentPage}
        totalPages={Math.ceil(getAllProducts?.length / itemsPerPage)}
        onPageChange={setCurrentPage}
      />

      {isModalProductOpen && (
        <ModalCreateProductEKO
          open
          onClose={() => setIsModalProductOpen(false)}
        />
      )}

      {isProductModalOpen && (
        <Card>
          <CardHeader>
            <CardTitle>Selecionar Produtos</CardTitle>
          </CardHeader>
          <CardContent>
            <Label htmlFor="">Selecione um Produto</Label>
            <Select>
              <SelectItem value="" disabled>
                <option value={""}>Escolha um produto</option>
                {products.map((p) => (
                  <option key={p.id_product} value={p.id_product}>
                    {p.name_product}
                  </option>
                ))}
              </SelectItem>
            </Select>
          </CardContent>
          <CardFooter>
            <Button>Fechar</Button>
            <Button>Selecionar</Button>
          </CardFooter>
        </Card>
      )}

      {isEditModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-gray-500 bg-opacity-50">
          <div className="bg-white px-3 py-1 rounded-lg shadow-lg w-11/12 max-w-md">
            <h2 className="text-lg font-semibold mb-4">Editar Produto</h2>
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="mb-4">
                <Label
                  htmlFor="editName"
                  className="block text-sm font-medium text-gray-800"
                >
                  Nome
                </Label>
                <Input
                  id="editName"
                  {...register("name")}
                  className="mt-1 block  w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
                {errors.name && (
                  <p className="text-red-500 text-sm">{errors.name.message}</p>
                )}
              </div>

              <div className="mb-4">
                <Label
                  htmlFor="editPrice"
                  className="block text-sm font-medium text-gray-700"
                >
                  Preço
                </Label>
                <Input
                  id="editPrice"
                  type="number"
                  {...register("price")}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
                {errors.price && (
                  <p className="text-red-500 text-sm">{errors.price.message}</p>
                )}
              </div>
              <div className="mb-4">
                <Label htmlFor="editQuantity">Quantidade</Label>
                <Input
                  id="editQuantity"
                  type="number"
                  {...register("quantity")}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
                {errors.quantity && (
                  <p className="text-red-500 text-sm">
                    {errors.quantity.message}
                  </p>
                )}
              </div>
              <div className="mb-4">
                <Label htmlFor="" className="">
                  Descrição
                </Label>
                <Input
                  id="editcategory"
                  type="text"
                  {...register("category")}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
                {errors.category && (
                  <p className="text-red-500 text-sm">
                    {errors.category.message}
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="editDateValidade" className="">
                  Data de Expiração
                </Label>
                <Input
                  id="editDateValidate"
                  type="date"
                  {...register("date_validate")}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
                {errors.date_validade && (
                  <p className="text-red-500 text-sm">
                    {errors.date_validade.message}
                  </p>
                )}
              </div>
              <div className="flex justify-end py-3 space-x-2">
                <Button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="items-center border shadow-none border-black inline-flex justify-center py-2 px-4 text-sm font-medium rounded-md bg-transparent text-black"
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white"
                >
                  {handleSaveEdit.isPending ? "Salvando..." : "Salvar"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
