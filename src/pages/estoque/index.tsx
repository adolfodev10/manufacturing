import { ModalCreateProductEstoqueEKO } from "@/components/modal-estoque";
import { Pagination } from "@/components/pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { CreateProductFormValues } from "@/interfaces/routes/product";
import { estoqueRoutes } from "@/modules/services/api/estoque";
import { addProductRoutes } from "@/modules/services/api/product/add";
import { useAuthStore } from "@/modules/services/store/auth-store";
import { queryClient } from "@/query-provider";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  PencilIcon,
  PlusCircle,
  PlusIcon,
  Printer,
  Trash2,
} from "lucide-react";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

type Product = {
  id_product?: string;
  id_estoque?: string;
  name_product: string;
  category?: string;
  price: string;
  quantity: string;
  user_id?: string;
  date_validate?: Date | string;
  estado?: string;
  created_at?: string;
  updated_at?: string;
} & ({ id_product: string } | { id_estoque: string });

type CreateEstoqueFormValues = {
  id_estoque?: string;
  name: string;
  category?: string;
  price: string;
  quantity: string;
  date_validate?: string;
  user_id?: string;
};

export const Estoque = () => {
  const printRef = useRef<HTMLDivElement>(null);
  const { user } = useAuthStore();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isModalProductOpen, setIsModalProductOpen] = useState(false);
  const [, setEstoqueToEdit] = useState<Estoque | null>(null);

  const schemas = z.object({
    id_estoque: z.string().uuid().optional(),
    name: z.string().min(3),
    category: z.string().min(4),
    price: z.string(),
    quantity: z.string(),
    date_validate: z.string().min(1, "Data de validade é obrigatória"),
  });

  const role = user?.role;

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<CreateProductFormValues>({
    resolver: zodResolver(schemas),
  });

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

  function mapEstoqueToProduct(estoque: Estoque): Product {
    const expired = new Date(estoque.date_validate) < new Date();
    return {
      id_product: estoque.id_estoque ?? "",
      name_product: estoque.name,
      category: estoque.category ?? "",
      price: String(estoque.price),
      quantity: String(estoque.quantity),
      user_id: estoque.user_id ?? "",
      date_validate: new Date(estoque.date_validate),
      estado: expired ? "EXPIRADO" : "VENDENDO",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
  }

  const handleDelete = async (id_estoque: string) => {
    try {
      await estoqueRoutes.deleteProduct(id_estoque);
      toast.success("Produto eliminado do estoque com sucesso!");
      queryClient.invalidateQueries({ queryKey: ["estoque"] });
    } catch (error: any) {
      const message = error?.response?.data?.error || "Erro desconhecido";
      toast.error(message);
      console.error("Erro ao apagar produto do estoque", error);
    }
  };

  const deletedProduct = async (p: string) => {
    const response = await estoqueRoutes.deleteProduct(p);
    return response;
  };

  const handleAddInVenda = async (s: Estoque) => {
    try {
      const product = mapEstoqueToProduct(s);
      const response = await addProductRoutes.AddProduct(product);
      if (response) {
        toast.success("Produto adicionado à venda com sucesso!");
        deletedProduct(s.id_estoque);
        await queryClient.invalidateQueries({ queryKey: ["estoque"] });
      }
    } catch (error) {
      console.error("Erro ao adicionar produto à venda:", error);
      toast.error("Erro ao adicionar produto à venda.");
    }
  };

  const totalEntrada =
    estoque?.reduce((acc: number, s: Estoque) => {
      const price = Number(s.price) || 0;
      const quantity = Number(s.quantity) || 0;
      return acc + price * quantity;
    }, 0) ?? 0;

  const totalSaida =
    estoque?.reduce((acc: number, s: Estoque) => {
      const price = Number(s.price) || 0;
      return acc + price;
    }, 0) ?? 0;

  const total = totalEntrada + totalSaida;

  const onSubmit = async (data: CreateEstoqueFormValues) => {
    if (!data.id_estoque) {
      toast.error("ID do estoque não encontrado.");
      return;
    }

    const validateDate = data.date_validate
      ? new Date(data.date_validate)
      : null;
    const today = new Date();
    const isExpired = validateDate ? validateDate < today : false;

    handleSaveEdit.mutate({
      id_estoque: data.id_estoque,
      name: data.name as string,
      category: data.category,
      price: data.price,
      quantity: data.quantity,
      date_validate: data.date_validate as any,
      created_at: new Date().toISOString(),
      estado: isExpired ? "EXPIRADO" : "NAO_VENDIDO",
      updated_at: new Date().toISOString(),
      user_id: data.user_id ?? "",
    });
  };

  const handleEdit = (e: Estoque) => {
    setEstoqueToEdit(e);
    setValue("id_estoque", e.id_estoque);
    setValue("name", e.name);
    setValue("category", e.category ?? "Sem categoria");
    setValue("price", e.price);
    setValue("quantity", e.quantity);
    setValue(
      "date_validate",
      e.date_validate
        ? new Date(e.date_validate).toISOString().split("T")[0]
        : ""
    );
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = useMutation({
    mutationFn: async (p: Estoque) => {
      const { id_estoque, ...data } = p;
      return await estoqueRoutes.updateProduct(id_estoque, data as any);
    },
    onSuccess: async () => {
      toast.success("Produto editado com sucesso!");
      await queryClient.invalidateQueries();
      setIsEditModalOpen(false);
    },
    onError: (error) => {
      console.log("Erro: ", error);
      toast.error("Erro ao editar produto e estoque");
    },
  });

  const handlePrint = () => {
    if (!estoque || estoque.length === 0) return;

    const total = estoque?.reduce((acc: number, e: EstoqueTotal) => {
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
          <h2>Lista de Produtos em estoque</h2>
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

  return (
    <>
      {role === "ADMINISTRADOR" && (
        <>
          <div className="flex gap-2 items-center justify-between">
            <Button
              onClick={handlePrint}
              className="font-thin bg-black text-white flex items-center justify-between"
            >
              Imprimir
              <Printer />
            </Button>
            <Button
              onClick={handleRegisterProduct}
              className="font-thin bg-black text-white flex items-center justify-between"
            >
              <PlusCircle />
              Cadastrar
            </Button>
          </div>
        </>
      )}

      <div ref={printRef}>
        <>
          <Table className="py-4 my-4 overflow-x-auto w-full">
            <TableHeader className="font-bold">
              <TableRow className="font-bold">
                <TableHead className="text-xs">Nº</TableHead>
                <TableHead className="text-xs">Nome</TableHead>
                <TableHead className="text-xs">Categoria</TableHead>
                <TableHead className="text-xs">Preço</TableHead>
                <TableHead className="text-xs">Quantidade</TableHead>
                <TableHead className="text-xs">Expiração</TableHead>
                <TableHead className="text-xs">Estado</TableHead>
                <TableHead className="text-xs">Criação</TableHead>
                <TableHead className="text-xs">Atualização</TableHead>
                {role === "ADMINISTRADOR" && (
                  <TableHead id="acao" className="text-xs">
                    Acções
                  </TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody className="text-xs">
              {estoque?.map((e: Estoque, index: number) => {
                const validateDate = new Date(e.date_validate);
                const today = new Date();
                const isExpired = validateDate < today;
                return (
                  <TableRow key={e.id_estoque}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>{e.name}</TableCell>
                    <TableCell>{e.category}</TableCell>
                    <TableCell>{e.price}</TableCell>
                    <TableCell>{e.quantity}</TableCell>
                    <TableCell>
                      {new Date(e.date_validate)
                        .toLocaleDateString("pt-PT")
                        ?.slice(0, 10)}
                    </TableCell>
                    <TableCell
                      className={`${
                        new Date(e.date_validate) < new Date()
                          ? "font-semibold text-red-500"
                          : "text-black"
                      }`}
                    >
                      {new Date(e.date_validate) < new Date()
                        ? "EXPIRADO"
                        : "NAO_VENDIDO"}
                    </TableCell>
                    <TableCell>
                      {new Date(e.created_at)
                        .toLocaleDateString("pt-PT")
                        ?.slice(0, 10)}
                    </TableCell>
                    <TableCell>
                      {new Date(e.updated_at)
                        .toLocaleDateString("pt-PT")
                        ?.slice(0, 10)}
                    </TableCell>

                    {role === "ADMINISTRADOR" && (
                      <TableCell id="acao" className="flex gap-3">
                        {isExpired ? (
                          <>
                            <Button
                              onClick={() => handleEdit(e)}
                              title={`Editar ${e.name}`}
                              className="items-center border-yellow-700 border w-2 shadow-none bg-transparent"
                            >
                              <PencilIcon className="size-2 text-yellow-700" />
                            </Button>

                            <Button
                              onClick={() => handleDelete(e.id_estoque)}
                              title={`Eliminar ${e.name}`}
                              className="items-center border-red-500 bg-transparent border  w-2 shadow-none"
                            >
                              <Trash2 className="size-2 text-red-500" />
                            </Button>
                          </>
                        ) : (
                          <>
                            <Button
                              onClick={() => handleEdit(e)}
                              title={`Editar ${e.name}`}
                              className="items-center border-yellow-700 border w-2 shadow-none bg-transparent"
                            >
                              <PencilIcon className="size-2 text-yellow-700" />
                            </Button>

                            <Button
                              onClick={() => handleDelete(e.id_estoque)}
                              title={`Eliminar ${e.name}`}
                              className="items-center border-red-500 bg-transparent border  w-2 shadow-none"
                            >
                              <Trash2 className="size-2 text-red-500" />
                            </Button>

                            <Button
                              type="submit"
                              title={`Adicionar na loja`}
                              onClick={() => handleAddInVenda(e)}
                              className="items-center border-black border bg-transparent w-2 shadow-none"
                            >
                              <PlusIcon className="size-2 text-black" />
                            </Button>
                          </>
                        )}
                      </TableCell>
                    )}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </>
      </div>
      <Pagination currentPage={1} totalPages={5} onPageChange={() => 2} />

      {role === "ADMINISTRADOR" && (
        <div className="bg-white p-4">
          <h2 className="text-lg font-semibold mb-4">Resumo do Estoque</h2>
          <section className="flex gap-2 justify-between p-2">
            <div className="flex flex-col justify-between">
              <div className="text-sm mb-3 font-thin text-gray-900">
                Total de Produtos Cadastrados:
                <span className="font-bold ml-1">{estoque?.length}</span>
              </div>
              <div className="text-sm mb-3 font-thin text-gray-900">
                Valor Total do Estoque:
                <span className="font-bold ml-1">
                  {total?.toLocaleString("pt-PT", {
                    style: "currency",
                    currency: "AOA",
                  })}
                </span>
              </div>
            </div>
            <div className="flex flex-col justify-between">
              <div className="text-sm mb-3 font-thin text-gray-900">
                Entradas:
                <span className="font-bold ml-1">
                  {totalEntrada?.toLocaleString("pt-PT", {
                    style: "currency",
                    currency: "AOA",
                  })}
                </span>
              </div>
              <div className="text-sm mb-3 font-thin text-gray-900">
                Saídas:
                <span className="font-bold ml-1">
                  {totalSaida?.toLocaleString("pt-PT", {
                    style: "currency",
                    currency: "AOA",
                  })}
                </span>
              </div>
            </div>
          </section>
        </div>
      )}

      {isModalProductOpen && (
        <ModalCreateProductEstoqueEKO
          open
          onClose={() => setIsModalProductOpen(false)}
        />
      )}

      {isEditModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-gray-500 bg-opacity-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-11/12 max-w-md">
            <h2 className="text-lg font-semibold mb-4">Editar Produto</h2>
            <form onSubmit={handleSubmit(onSubmit)}>
              <input type="hidden" {...register("id_estoque")} />
              <div className="mb-4">
                <label
                  htmlFor="editName"
                  className="block text-sm font-medium text-gray-700"
                >
                  Nome
                </label>
                <Input
                  id="editName"
                  {...register("name")}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
                {errors.name && (
                  <p className="text-red-500 text-sm">{errors.name.message}</p>
                )}
              </div>
              <div className="mb-4">
                <label
                  htmlFor="editDescricao"
                  className="block text-sm font-medium text-gray-700"
                >
                  Descrição
                </label>
                <Input
                  id="editDescricao"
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
              <div className="mb-4">
                <label
                  htmlFor="editPreco"
                  className="block text-sm font-medium text-gray-700"
                >
                  Preço
                </label>
                <Input
                  id="editPreco"
                  {...register("price")}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
                {errors.price && (
                  <p className="text-red-500 text-sm">{errors.price.message}</p>
                )}
              </div>
              <div className="mb-4">
                <label
                  htmlFor="editQuantidade"
                  className="block text-sm font-medium text-gray-700"
                >
                  Quantidade
                </label>
                <Input
                  id="editQuantidade"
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
                <label
                  htmlFor="editDate"
                  className="block text-sm font-medium text-gray-700"
                >
                  Data de Validade
                </label>
                <p className="block text-xs font-thin text-gray-800 ">
                  * Coloque a data correcta!
                </p>
                <Input
                  type="date"
                  id="editDate"
                  {...register("date_validate")}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
                {errors.date_validate && (
                  <p className="text-red-500 text-sm">
                    {errors.date_validate.message}
                  </p>
                )}
              </div>
              <div className="flex justify-end space-x-2">
                <Button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="inline-flex text-black border-black justify-center py-2 px-4 border bg-transparent shadow-sm text-sm font-medium rounded-md"
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-black"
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
