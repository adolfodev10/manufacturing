import * as React from "react";
import { TrendingUp } from "lucide-react";
import { Cell, Label, Pie, PieChart } from "recharts";
import { useQuery } from "@tanstack/react-query";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { invoiceRoutes } from "@/modules/services/api/invoices";

const chartConfig = {
  visitors: {
    label: "Visitors",
  },
} satisfies ChartConfig;

export default function CardTotalDividas() {
  const { data } = useQuery({
    queryKey: ["totalDividas"],
    queryFn: async () => {
      const response = await invoiceRoutes.getAll();
      return response;
    },
  });


  const chartData = React.useMemo(() => {
    if (!Array.isArray(data?.invoices)) return [];

    
    const counts = {
      PAGAS: 0,
      NAO_PAGAS: 0,
    };

    data?.invoices.forEach((d: any) => {
      if (d.approval === "PAGAS") counts.PAGAS += 1;
      else counts.NAO_PAGAS += 1;
    });
    
    return [
      {
        divida: "PAGAS",
        visitors: counts.PAGAS,
        fill: "#6d28d9",
      },
      {
        divida: "NAO_PAGAS",
        visitors: counts.NAO_PAGAS,
        fill: "red",
      },
    ];
  }, [data?.invoices]);

  const totalDividas = chartData.reduce((acc, curr) => acc + curr.visitors, 0);

  return (
    <Card
      className="
        flex flex-col h-auto mb-4 
        w-[99%] max-w-md
        sm:max-w-lg
        md:max-w-full
        lg:max-w-2xl
        mx-auto
        border rounded-lg dark:bg-gray-800 dark:border-gray-700
      "
    >
      <CardHeader className="items-center pb-0">
        <CardTitle className="text-xl">Dividas na Empresa</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 pb-0">
        <ChartContainer
          config={chartConfig}
          className="
              flex items-center mt-10 
              max-h-[280px] max-w-full
              mx-auto
              aspect-square
              sm:max-h-[320px]
              md:max-h-[350px]
              lg:max-h-[235px]
            "
          style={{ width: "100%" }}
        >
          <PieChart width={300} height={300}>
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent hideLabel />}
            />
            <Pie
              data={chartData}
              dataKey="visitors"
              nameKey="divida"
              innerRadius={60}
              strokeWidth={5}
              fill="var(--color-desktop)"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
              <Label
                content={({ viewBox }) => {
                  if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                    return (
                      <text
                        x={viewBox.cx}
                        y={viewBox.cy}
                        textAnchor="middle"
                        dominantBaseline="middle"
                      >
                        <tspan
                          x={viewBox.cx}
                          y={viewBox.cy}
                          className="fill-foreground text-3xl font-bold"
                        >
                          {totalDividas <= 0  ? "0" : totalDividas}
                        </tspan>
                        <tspan
                          x={viewBox.cx}
                          y={(viewBox.cy || 0) + 24}
                          className="fill-muted-foreground"
                        >
                          {totalDividas <= 0 ? "Dívida" : "Dívidas"}
                        </tspan>
                      </text>
                    );
                  }
                  return null;
                }}
              />
            </Pie>
          </PieChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className="flex-col gap-2 text-sm">
        <div className="flex gap-2 leading-none">
          Este gráfico mostra o total de dívidas feitas na farmácia{" "}
          <TrendingUp className="h-4 w-4 text-black" />
        </div>
      </CardFooter>
    </Card>
  );
}
