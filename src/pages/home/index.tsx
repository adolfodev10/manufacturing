import { ChartBar } from "lucide-react";

interface CardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  borderColor?: string;
}

export const Home = () => {
  return (
    <main className="w-full justify-between overflow-hidden bg-fixed bg-cover bg-center m-auto p-2">
      <div className="gap-3 md:grid-cols-2 sm:grid-cols-1 lg:grid grid-cols-2 -mt-1 py-8 lg:w-full w-full m-auto justify-between  px-3 items-center">
        <StatCard
          title="Total de Clientes"
          value={127}
          subtitle="Todos os clientes cadastrados"
          borderColor="#B032E7"
        />
        <StatCard
          title="Total de Funcionários"
          value={342}
          subtitle="Todos que trabalham na empresa"
          borderColor="#B032E7"
        />
        <StatCard title="Total de Produtos" value={89} subtitle="+7 este mês" />
        <StatCard
          title="Produtos em Estoque"
          value={15}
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
        <h1 className="text-xl font-bold mb-1 text-[#B032E7]">{value}</h1>
        <ChartBar className="text-[#B032E7]" />
      </div>
      <span className="text-xs text-black">{subtitle}</span>
    </div>
  </article>
);
