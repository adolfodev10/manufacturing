import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { vendaRoutes } from "@/modules/services/api/vendas";
import { useQuery } from "@tanstack/react-query";
import { Eye, Printer } from "lucide-react";
import { useRef } from "react";
import { toast } from "sonner";

export const Relatorios = () => {
  const printRef = useRef<HTMLDivElement>(null);

  const groupProductsByDate = (p: IProduct[]) => {
    return p.reduce((acc: Record<string, IProduct[]>, p) => {
      const dateKey = new Date(p.created_at)
        .toLocaleDateString("pt-AO")
        .slice(0, 10);
      if (!acc[dateKey]) {
        acc[dateKey] = [];
      }
      acc[dateKey].push(p);
      return acc;
    }, {});
  };

  const { data: products } = useQuery({
    queryKey: ["produtos"],
    queryFn: async () => {
      const response = await vendaRoutes.getAll();
      return response;
    },
  });

  const handlePrintPDF = () => {
    if (!products || products?.length === 0) {
      toast.error("Sem relatório disponível");
    }
    const total = products.reduce((acc: number, p: ProductTotal) => {
      const price: number = parseFloat(p.price) ?? 0;
      const quantity: number = parseFloat(p.quantity) ?? 0;
      return acc + price * quantity;
    }, 0);

    const content = printRef.current?.innerHTML || "";
    const printWindow = window.open("", "", "width=1000,height=700");

    if (printWindow) {
      printWindow.document.writeln(`
        <html>
        <head>
          <title>Produtos Vendido Hoje</title>
          <style>
           table { width: 100%; border-collapse: collapse;}
           th, td { border: 1px solid black; padding: 8px; font-size: 12px; }
           #acao{ display:none; }
           th { background-color: #f0f0f0; }
          .total-container { margin-top: 20px; font-size: 14px; font-weight: bold; }
          </style>
        </head>
        <body>
        <p>Operador: ${""}</p>
          <h2>Produto vendidos até hoje ${new Date()
            .toLocaleDateString("pt-AO")
            .toString()}</h2>
          ${content}
          <div class="total-container">
          Total : ${total.toLocaleString("pt-PT", {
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

  const grouped = products ? groupProductsByDate(products) : {};

  if (!products) {
    return (
      <>
        <div className="flex items-center justify-center m-auto">
          <p className="text-center my-4 text-md text-red-400">
            Nenhum Produto Encontrado
          </p>
        </div>
      </>
    );
  }
  return (
    <div className="p-4 space-y-4">
      <p className="text-xl text-black font-semibold">
        {products?.length === 0 ? "Sem relatório diário" : "Relatório diário"}
      </p>

      {products?.length !== 0 && (
        <Button
          onClick={handlePrintPDF}
          className="bg-black text-white flex gap-2"
        >
          <Printer className="size-4" />
          Imprimir
        </Button>
      )}

      {!products && (
        <Button className="text-white bg-black flex gap-2">
          <Eye className="size-4" />
          Ver
        </Button>
      )}

      <div ref={printRef} className="flex flex-col m-auto space-y-4 w-full">
        {Object.entries(grouped).map(([date, group]) => (
          <div key={date} className="w-full flex flex-col m-auto">
            <h3 className="text-md font-bold mb-2">
              {date === new Date().toLocaleDateString("pt-AO") ? "Hoje" : date}
            </h3>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Categoria</TableHead>
                  <TableHead>Preço</TableHead>
                  <TableHead>Quantidade</TableHead>
                  <TableHead>Expiração</TableHead>
                  <TableHead>Criação </TableHead>
                  <TableHead>Vendido aos</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {group?.map((p) => (
                  <TableRow key={p.id_product}>
                    <TableCell>{p.name_product}</TableCell>
                    <TableCell>{p.category}</TableCell>
                    <TableCell>{p.price}</TableCell>
                    <TableCell>{p.quantity}</TableCell>
                    <TableCell>
                      {new Date(p.date_validate)
                        .toLocaleString("pt-PT")
                        ?.slice(0, 10)}
                    </TableCell>
                    <TableCell>
                      {new Date(p.created_at)
                        .toLocaleString("pt-PT")
                        ?.slice(0, 10)}
                    </TableCell>
                    <TableCell>
                      {new Date(p.updated_at)
                        .toLocaleString("pt-PT")
                        ?.slice(0, 10) + " - " + 
                        new Date(p.updated_at)
                        .toLocaleTimeString("pt-AO")
                        ?.slice(0,10)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ))}
      </div>
    </div>
  );
};
