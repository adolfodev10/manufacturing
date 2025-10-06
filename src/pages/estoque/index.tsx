import { Button } from "@/components/ui/button";
import {
  PencilIcon,
  PlusCircle,
  PlusSquareIcon,
  Printer,
  Trash2,
} from "lucide-react";

export const Estoque = () => {
  const role = "ADMINISTRADOR";

  return (
    <>
      {role === "ADMINISTRADOR" && (
        <>
          <div className="flex gap-2 items-center justify-between">
            <Button
              onClick={() => ""}
              className="font-thin bg-black text-white flex items-center justify-between"
            >
              Imprimir
              <Printer />
            </Button>
            <Button
              onClick={() => ""}
              className="font-thin bg-black text-white flex items-center justify-between"
            >
              <PlusCircle />
              Cadastrar
            </Button>
          </div>
        </>
      )}

      <div ref={undefined}>
        <>
          <table className="py-4 my-4 overflow-x-auto w-full">
            <thead className="font-bold">
              <tr className="font-bold">
                <th className="text-xs">Nº</th>
                <th className="text-xs">Nome</th>
                <th className="text-xs">Descrição</th>
                <th className="text-xs">Preço</th>
                <th className="text-xs">Quantidade</th>
                <th className="text-xs">Data de Validade</th>
                <th className="text-xs">Status</th>
                <th className="text-xs">Data de Criação</th>
                <th className="text-xs">Data de Atualização</th>
                {role === "ADMINISTRADOR" && (
                  <th id="acao" className="text-xs">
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
                <td>{new Date().toLocaleDateString("pt-PT")?.slice(0, 10)}</td>
                <td>{}</td>
                <td>{new Date().toLocaleDateString("pt-PT")?.slice(0, 10)}</td>
                <td>{new Date().toLocaleDateString("pt-PT")?.slice(0, 10)}</td>
                {role === "ADMINISTRADOR" && (
                  <td id="acao" className="flex gap-3">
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
                  </td>
                )}
              </tr>
            </tbody>
          </table>
        </>
      </div>
    </>
  );
};
