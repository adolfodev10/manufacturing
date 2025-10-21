import { Pagination } from "@/components/pagination";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { schema } from "@/lib/schema";
import { estoqueRoutes } from "@/modules/services/api/estoque";
import { useAuthStore } from "@/modules/services/store/auth-store";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import {
  PencilIcon,
  PlusCircle,
  PlusSquareIcon,
  Printer,
  Trash2,
} from "lucide-react";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";

export const Estoque = () => {
  const printRef = useRef<HTMLDivElement>(null);
  const { user } = useAuthStore();
  const [isModalProductOpen, setIsModalProductOpen] = useState(false);

  const role = user?.role;

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<CreateProductFormValues>({
    resolver: zodResolver(schema),
  });

  const { data: estoque } = useQuery({
    queryKey: ["estoque"],
    queryFn: async () => {
      const response = await estoqueRoutes.getAll();
      return response;
    },
    refetchInterval: 3000,
  });

  console.log("Estoque: ", estoque);

  const handleRegisterProduct = () => {
    setIsModalProductOpen(true);
  };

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
                <TableHead className="text-xs">Descrição</TableHead>
                <TableHead className="text-xs">Preço</TableHead>
                <TableHead className="text-xs">Quantidade</TableHead>
                <TableHead className="text-xs">Data de Validade</TableHead>
                <TableHead className="text-xs">Status</TableHead>
                <TableHead className="text-xs">Data de Criação</TableHead>
                <TableHead className="text-xs">Data de Atualização</TableHead>
                {role === "ADMINISTRADOR" && (
                  <TableHead id="acao" className="text-xs">
                    Acções
                  </TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody className="text-xs">
              <TableRow>
                <TableCell></TableCell>
                <TableCell></TableCell>
                <TableCell></TableCell>
                <TableCell></TableCell>
                <TableCell></TableCell>
                <TableCell>
                  {new Date().toLocaleDateString("pt-PT")?.slice(0, 10)}
                </TableCell>
                <TableCell>{}</TableCell>
                <TableCell>
                  {new Date().toLocaleDateString("pt-PT")?.slice(0, 10)}
                </TableCell>
                <TableCell>
                  {new Date().toLocaleDateString("pt-PT")?.slice(0, 10)}
                </TableCell>
                {role === "ADMINISTRADOR" && (
                  <TableCell id="acao" className="flex gap-3">
                    <Button
                      onClick={() => ""}
                      title={`Editar`}
                      className="bg-yellow-500 text-white p-1 rounded-md text-sm"
                    >
                      <PencilIcon className="size-5" />
                    </Button>
                    <Button
                      onClick={() => ""}
                      title={`Eliminar`}
                      className="bg-red-500 text-white p-1 rounded-md text-sm"
                    >
                      <Trash2 className="size-5" />
                    </Button>
                    <Button
                      type="submit"
                      title={`Adicionar na loja`}
                      onClick={() => ""}
                      className="bg-black text-white p-1 rounded-md text-sm"
                    >
                      <PlusSquareIcon className="size-5" />
                    </Button>
                  </TableCell>
                )}
              </TableRow>
            </TableBody>
          </Table>
        </>
      </div>
      <Pagination currentPage={1} totalPages={5} onPageChange={() => 2} />
    </>
  );
};
