import { Button } from "@/components/ui/button";
import { Eye, PencilIcon, PlusCircle, Printer } from "lucide-react";

export const Produtos = () => {
  const role = "ADMINISTRADOR";
  return (
    <>
      {role === "ADMINISTRADOR" && (
        <div className="flex gap-2 items-center justify-between">
          <Button
            className="font-thin bg-black text-white flex items-center justify-between"
            onClick={() => ""}
          >
            <Printer />
            Imprimir
          </Button>

          <Button
            className="font-thin bg-black text-white flex items-center justify-between"
            onClick={() => ""}
          >
            <PlusCircle />
            Cadastrar
          </Button>
        </div>
      )}
      <div ref={undefined}>
        <table className="py-4 my-4 overflow-x-auto w-full">
          <thead className="font-bold">
            <tr className="font-bold">
              <th className="text-xs">Nº</th>
              <th className="text-xs">Nome</th>
              <th className="text-xs">Descrição</th>
              <th className="text-xs">Preço</th>
              <th className="w-[100px] text-xs">Quantidade</th>
              <th className="w-[100px] text-xs">Data de Validade</th>
              <th className="w-[100px] text-xs">Status</th>
              <th className="w-[100px] text-xs">Data de Criação</th>
              <th className="w-[100px] text-xs">Data de Atualização</th>
              {role === "ADMINISTRADOR" && (
                <th id="acao" className="w-[100px] text-xs">
                  Acções
                </th>
              )}
            </tr>
          </thead>

          <tbody className="text-xs">
            <tr>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              {role === "ADMINISTRADOR" && (
                <td id="acao" className="flex gap-3">
                  <Button
                    onClick={() => ""}
                    title="Editar"
                    className="bg-yellow-500 text-white p-1 rounded-md text-sm"
                  >
                    <PencilIcon className="size-5" />
                  </Button>

                  <Button
                    title={`Ver detalhes`}
                    className="text-white bg-blue-500 p-1 rounded-md text-sm"
                  >
                    <Eye className="size-5" />
                  </Button>
                </td>
              )}
            </tr>
          </tbody>
        </table>
      </div>
    </>
  );
};
