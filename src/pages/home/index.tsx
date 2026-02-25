import { clientRoutes } from "@/modules/services/api/clients";
import { estoqueRoutes } from "@/modules/services/api/estoque";
import { productRoutes } from "@/modules/services/api/product";
import { userRoutes } from "@/modules/services/api/user";
import { useQuery } from "@tanstack/react-query";
import { Users, Users2, ShoppingCart, Package } from "lucide-react";

interface CardProps {
  title: string;
  value: string;
  subtitle?: string;
  borderColor?: string;
}

export const Home = () => {
  const { data: totalClientes } = useQuery({
    queryKey: ["total-clientes"],
    queryFn: async () => {
      const response = await clientRoutes.getAll();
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

   const { data: totalProdutos } = useQuery({
    queryKey: ["total-produtos"],
    queryFn: async () => {
      const response = await productRoutes.getAll();
      return response;
    },
  });

   const { data: totalEstoque } = useQuery({
    queryKey: ["total-estoque"],
    queryFn: async () => {
      const response = await estoqueRoutes.getAll();
      return response;
    },
  });
  return (
    <main className="w-full justify-between overflow-hidden bg-fixed bg-cover bg-center m-auto p-2">
      <div className="gap-3 md:grid-cols-2 sm:grid-cols-1 lg:grid grid-cols-2 -mt-1 py-8 lg:w-full w-full m-auto justify-between  px-3 items-center">
        <StatCard
          title="Total de Clientes"
          value={(totalClientes?.length ?? 0).toString()}
          subtitle="Todos os clientes cadastrados"
          borderColor="#B032E7"
        />
        <StatCard
          title="Total de Funcionários"
          value={(totalFuncionarios?.length ?? 0).toString()}
          subtitle="Todos que trabalham na empresa"
          borderColor="#B032E7"
        />
        <StatCard
          title="Total de Produtos"
          value={totalProdutos?.length}
          subtitle="+7 este mês"
        />
        <StatCard
          title="Produtos em Estoque"
          value={totalEstoque?.length}
          subtitle="Requer atenção imediata"
        />
      </div>
    </main>
  );
};

const StatCard = ({ title, value, subtitle, borderColor }: CardProps) => (
  <article className="w-full mb-3 m-auto items-center justify-center">
    <div
      className={`shadow-[0px_0px_1px_gray] bg-[${borderColor}] text-white p-11 rounded-lg`}
    >
      <h2 className="mb-2 text-xl font-semibold text-black">{title}</h2>
      <div className="flex justify-between gap-5">
        <h1 className="text-2xl font-bold mb-1 text-[#B143E8]">{value}</h1>
        {title === "Total de Clientes" ? (
          <Users className="size-1/12 text-[#B032E7]" />

        ) : title === "Total de Funcionários" ? (
          <Users2 className="size-1/12 text-[#B032E7]" />
        ) : title == "Total de Produtos" ? (
          <ShoppingCart  className="size-1/12 text-[#B032E7]" />
        ) : (
          <Package className="size-1/12 text-[#B032E7]" />
        )}
      </div>
      <span className="text-xs text-black">{subtitle}</span>
    </div>
  </article>
);
