import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { productRoutes } from "@/modules/services/api/product";
import { useQuery } from "@tanstack/react-query";
import { TrendingUp } from "lucide-react";

// const chartConfig = {
//     vendas: {
//         label: "Vendas",
//     },
//     venda: {
//         label: "Venda",
//         color: "#0f766e",
//     },
// } satisfies ChartConfig;

export default function CardTotalVendas() {
  const { data, isLoading } = useQuery({
    queryKey: ["financing"],
    queryFn: async () => {
      const response = await productRoutes.getAllProductTheVenda();
      const today = new Date();

      const filtered = response.filter((product: any) => {
        const validade = new Date(product.date_validate);
        return validade >= today;
      });
      return filtered;
    },
  });

  const vendaCount = data?.length || 0;

  const chartData = [
    {
      vendas: "venda",
      venda: vendaCount,
      fill: "black",
    },
  ];

  return (
    <Card className="flex flex-col w-full rounded-lg border dark:bg-black">
      <CardHeader className="items-center pb-0">
        <CardTitle className="text-xl">Total de Produtos a Venda</CardTitle>
      </CardHeader>

      <CardContent className="flex-1 flex items-center justify-center pb-0">
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            A processar...
          </div>
        ) : (
          <div className="flex items-center justify-center mt-8 w-full max-w-[320px] aspect-square">
            {chartData.map((e) => e.venda)} {" - "}
            <div>
              <div>
                <div>
                  {/* <Label
                        content={({ viewBox }:any)=> {
                            if(viewBox && "cx" in viewBox && "cy" in viewBox){
                                return(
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
                                            10
                                        </tspan>

                                           <tspan 
                                        x={viewBox.cx}
                                        y={(viewBox.cy || 0) + 24}
                                        className="fill-muted-foreground"
                                        >
                                            10 Produtos
                                        </tspan>
                                    </text>
                                );
                            }
                            return null;
                        }}
                        /> */}
                  {vendaCount === 1
                    ? " - Produto a venda"
                    : " - Produtos a venda"}
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>

      <CardFooter className="flex flex-col gap-2 text-sm px-4 py-3">
        <div className="flex items-center gap-2 text-center md:text-left leading-none">
          Gráfico estatístico do total de produtos dentro da farmácia sem
          incluir o estoque
          <TrendingUp className="h-4 w-4 text-black" />
        </div>
      </CardFooter>
    </Card>
  );
}
