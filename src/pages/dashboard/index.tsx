import CardTotalDividas from "@/components/cards/total-dividas";
import CardTotalLuroByMonth from "@/components/cards/total-lucro";
import CardTotalVendas from "@/components/cards/total-vendas";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { clientRoutes } from "@/modules/services/api/clients";
import { invoiceRoutes } from "@/modules/services/api/invoices";
import { userRoutes } from "@/modules/services/api/user";
import { useQuery } from "@tanstack/react-query";

export const Dashboard = () => {

  const {data: totalClients} = useQuery({
    queryKey: ["total-clients"],
    queryFn: async () => {
      const response = await clientRoutes.getAll();
      return response;
    },
  });

  const {data: totalDividas} = useQuery({
    queryKey: ["total-dividas"],
    queryFn: async () => {
      const response = await invoiceRoutes.getAll();
      return response;
    },
  });

  const { data: totalFuncionarios } = useQuery({
    queryKey: ["total-funcionarios"],
    queryFn: async () => {
      const response = await userRoutes.getAllUser();
      return response;
    },
  });

  return (
    <main className="w-full justify-between overflow-hidden bg-fixed bg-cover bg-center m-auto p-2">
      <div className="mt-2 flex-1 gap-3 font-sans flex flex-col-reverse md:flex-row justify-around items-center">
        <Card className="w-full text-2xl bg-transparent md:text-4xl font-semibold mb-4">
          <CardHeader>
            <CardTitle className="text-xl">Total de Clientes</CardTitle>
          </CardHeader>
          <CardContent>
            <h1 className="text-violet-700 text-2xl">
              {totalClients?.length}
            </h1>
            <CardFooter>
              <p className="text-gray-700 text-sm font-normal">
                Todos os clientes cadastrados no sistema!
              </p>
            </CardFooter>
          </CardContent>
        </Card>

        <Card className="w-full text-2xl bg-transparent md:text-4xl font-semibold mb-4">
          <CardHeader>
            <CardTitle className="text-xl">Total de Dívidas</CardTitle>
          </CardHeader>
          <CardContent>
            <h1 className="text-violet-700 text-2xl">
              {totalDividas?.invoices?.length}
            </h1>
            <CardFooter>
              <p className="text-gray-700 text-sm font-normal">
                Todos os kilapes feitos na empresa!
              </p>
            </CardFooter>
          </CardContent>
        </Card>

        <Card className="w-full text-2xl bg-transparent md:text-4xl font-semibold mb-4">
          <CardHeader>
            <CardTitle className="text-xl">Total de Funcionários</CardTitle>
          </CardHeader>
          <CardContent>
            <h1 className="text-violet-700 text-2xl">
              {totalFuncionarios?.length}
            </h1>
            <CardFooter>
              <p className="text-gray-700 text-sm font-normal">
                Todos os que trabalham na empresa!
              </p>
            </CardFooter>
          </CardContent>
        </Card>
      </div>

      <CardTotalVendas />
      <div className="flex mt-2 gap-3">
        <CardTotalLuroByMonth />
        <CardTotalDividas />
      </div>
    </main>
  );
};
