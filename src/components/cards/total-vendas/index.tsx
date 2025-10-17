import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { TrendingUp } from "lucide-react";
import { useState } from "react";

const chartConfig = {
    vendas: {
        label: "Vendas",
    },
    venda: {
        label: "Venda",
        color: "#0f766e",
    },
} satisfies ChartConfig;


export default function CardTotalVendas(){

    const [isLoading, setIsLoading] = useState(false);


    return(
        <Card>
            <CardHeader>
                <CardTitle>Total de Produtos a Venda</CardTitle>
            </CardHeader>

            <CardContent>
                {isLoading ? (
                    <div>
                        A processar...
                    </div>
                ):(
                    <div>
                        <div>
                        <div>
                        <div>
                        <Label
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
                        />
                    </div>
                    </div>
                    </div>
                    </div>
                )}
            </CardContent>

            <CardFooter className="flex flex-col gap-2 text-sm text-muted-foreground px-4 py-3">
        <div className="flex items-center gap-2 text-center md:text-left leading-none">
          Gráfico estatístico do total de produtos dentro da farmácia sem
          incluir o estoque
          <TrendingUp className="h-4 w-4 text-black" />
        </div>
      </CardFooter>
        </Card>
    )
}