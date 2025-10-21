import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { monthNamesPT } from "@/lib/monthNamePT";
import { productRoutes } from "@/modules/services/api/product";
import { useQuery } from "@tanstack/react-query";
import { TrendingUp } from "lucide-react";
import { useMemo } from "react";
import {
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  XAxis,
  Tooltip as RechartsTooltip,
  Bar,
  LabelList,
} from "recharts";

const chartConfig = {
  desktop: {
    label: "Desktop",
    color: "#6d29d9",
  },
} satisfies ChartConfig;

export default function CardTotalLuroByMonth() {
  const lucroPorMes = useQuery({
    queryKey: ["lucro-por-mes"],
    queryFn: async () => {
      const response = await productRoutes.getProfitByMonth();
      return response;
    },
  });

  const lastFiveMonths = useMemo(() => {
    const months: string[] = [];
    const today = new Date();

    for (let i = 11; i >= 0; i--) {
      const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      months.push(`${year}-${month}`);
    }
    return months;
  }, []);

  const chartData = useMemo(() => {
    return lastFiveMonths.map((monthKey) => {
      const [, month] = monthKey?.split("-");

      const monthlyTotal = lucroPorMes.data
        ?.filter((item: any) => item.month === monthKey)
        ?.reduce((acc: number, item: any) => {
          const raw = item.totalLucro;

          const amount = Number(
            typeof raw === "string" ? raw.replace(",", ".") : raw
          );
          return acc + (isNaN(amount) ? 0 : amount);
        }, 0);

      return {
        mes: monthNamesPT[month as keyof typeof monthNamesPT] || month,
        "Lucro Por Mês-": monthlyTotal || 0,
      };
    });
  }, [lastFiveMonths, lucroPorMes.data]);

  return (
    <Card className="flex flex-col h-auto mb-2 max-w-full w-full sm:w-[500px] m-auto md:w-full lg:w-full xl:w-full 2xl:w-full">
      <CardHeader className="items-center pb-0">
        <CardTitle className="text-xl">Lucros por mês</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 pb-0">
        <ChartContainer config={chartConfig}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              accessibilityLayer
              data={chartData}
              margin={{
                top: 20,
                right: 20,
                left: 0,
                bottom: 20,
              }}
            >
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis
                dataKey="mes"
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => String(value).slice(0, 3)}
                tick={{ fontSize: 12, fontWeight: "bold" }}
              />
              <RechartsTooltip
                cursor={{ fill: "rgba(0,0,0,0.1)" }}
                content={<ChartTooltipContent />}
              />
              <Bar
                dataKey="Lucro Por Mês-"
                fill="var(--color-desktop)"
                radius={8}
              >
                <LabelList
                  points="top"
                  offset={8}
                  className="fill-foreground"
                  fontSize={12}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>

      <CardFooter className="flex-col gap-2 text-sm">
        <div className="flex items-center pt-5 gap-2 font-medium leading-none">
          Gráfico estatístico do total de lucros por mês
          <TrendingUp className="h-4 w-4 text-black" />
        </div>
      </CardFooter>
    </Card>
  );
}
