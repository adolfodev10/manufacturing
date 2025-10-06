import { Button } from "@/components/ui/button";
import { Printer, View } from "lucide-react";

export const Relatorios = () => {
  const products = "";
  return (
    <div className="p-4 space-y-4">
      <h1>{"Relatório diário"}</h1>

      <div className="flex gap-5 justify-between">
        <Button onClick={() => ""} className="bg-black text-white flex gap-2">
          <Printer className="size-4" />
          Imprimir
        </Button>

        {!products && (
          <Button className="text-white bg-black flex gap-2">
            <View className="size-4" />
            Ver
          </Button>
        )}
      </div>

      <div ref={undefined} className="flex flex-col m-auto space-y-4 w-full">
        {Object.entries("").map(([date]) => (
          <div key={date} className="w-full flex m-auto">
            <h3 className="text-md font-bold mb-2">
              {date === new Date().toLocaleDateString("pt-AO") ? "Hoje" : date}
            </h3>
            <table>
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Descrição</th>
                  <th>Preço</th>
                  <th>Quantidade</th>
                  <th>Data de Validade</th>
                  <th>Data de Criação </th>
                  <th>Data de Venda </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td></td>
                  <td>{new Date().toLocaleString("pt-PT")?.slice(0, 10)}</td>
                  <td>{new Date().toLocaleString("pt-PT")?.slice(0, 10)}</td>
                  <td>{new Date().toLocaleString("pt-PT")?.slice(0, 10)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        ))}
      </div>
    </div>
  );
};
