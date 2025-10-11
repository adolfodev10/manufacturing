import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PencilIcon, PlusCircleIcon, Trash2Icon } from "lucide-react";

export const Usuarios = () => {
  return (
    <>
      <div className="flex flex-col w-full">
        <div className="items-center flex justify-between gap-3">
          <Input
            placeholder="Pesquisar Usuários"
            value={""}
            onChange={() => ""}
          />
          <Button
            onClick={() => ""}
            className="bg-black text-white text-sm font-thin"
          >
            <PlusCircleIcon />
            Adicionar Usuário
          </Button>
        </div>

        <table className="py-4 my-4 overflow-x-auto w-full">
          <thead>
            <tr className="text-xs">
              <th>Nome</th>
              <th>Email</th>
              <th>Telefone</th>
              <th>Senha</th>
              <th>Nascimento</th>
              <th>Função</th>
              <th>Estado</th>
              <th>...</th>
            </tr>
          </thead>
          <tbody>
            <tr className="text-xs">
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td></td>
              <td className="flex gap-2 justify-center m-auto items-center">
                <Button
                  className="items-center bg-transparent border border-yellow-700 w-2 flex shadow-none"
                  title="Editar"
                >
                  <PencilIcon className="w-2 h-2 text-yellow-700" />
                </Button>
                <Button
                  onClick={() => ""}
                  className="items-center bg-transparent border border-red-700 w-2 flex shadow-none"
                  title="Eliminar"
                >
                  <Trash2Icon className="w-2 h-2 text-red-700" />
                </Button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </>
  );
};
