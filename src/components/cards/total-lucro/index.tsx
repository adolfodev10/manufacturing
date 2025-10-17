import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { TrendingUp } from "lucide-react";

export default function CardTotalLuroByMonth() {
  return (
    <Card className="flex flex-col h-auto mb-2 max-w-full w-full sm:w-[500px] m-auto md:w-full lg:w-full xl:w-full 2xl:w-full">
      <CardHeader className="items-center pb-0">
        <CardTitle className="text-xl">Lucros por mês</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 pb-0">
        <h1>k</h1>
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
