import { Bell, Package, AlertTriangle, FlaskConical } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useEstoqueAlerts } from "@/hooks/useEstoqueAlerts";
import { useAuthStore } from "@/modules/services/store/auth-store";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Link } from "react-router-dom";

export const NotificationBadge = () => {
  const { user } = useAuthStore();
  const userRole = user?.role?.toUpperCase();

  const { data } = useEstoqueAlerts(userRole !== "OPERADOR");

  const totalAlerts = data?.total || 0;
  const produtos = data?.produtos || [];
  const materiasPrimas = data?.materiasPrimas || [];

  if (userRole === "OPERADOR") return null;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label={`Alertas de estoque${totalAlerts > 0 ? ` (${totalAlerts})` : ""}`}
        >
          <Bell className="h-5 w-5" />
          {totalAlerts > 0 && (
            <Badge
              variant="destructive"
              className="absolute -top-1 -right-1 h-5 min-w-5 px-1 flex items-center justify-center text-[10px] rounded-full"
            >
              {totalAlerts}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-80 p-0" align="end">
        <div className="flex items-center gap-2 p-3 border-b">
          <AlertTriangle className="h-4 w-4 text-destructive" />
          <div className="flex-1">
            <h4 className="font-semibold text-sm">Alertas de Estoque</h4>
            <p className="text-xs text-muted-foreground">
              {totalAlerts === 0
                ? "Sem alertas no momento"
                : `${totalAlerts} ${totalAlerts === 1 ? "item precisa" : "itens precisam"} de atenção`}
            </p>
          </div>
        </div>

        {totalAlerts > 0 && (
          <ScrollArea className="max-h-[300px]">
            {produtos.length > 0 && (
              <div className="p-2">
                <p className="text-xs font-medium text-muted-foreground px-2 py-1">
                  Produtos ({produtos.length})
                </p>
                {produtos.map((prod: any) => (
                  <Link
                    key={prod.id}
                    to="/home/estoque"
                    className="flex items-center justify-between p-2 rounded-md hover:bg-accent transition-colors"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Package className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                      <span className="text-sm truncate">{prod.nome}</span>
                    </div>
                    <Badge variant="secondary" className="text-[10px] shrink-0 ml-2">
                      {prod.quantidade} un.
                    </Badge>
                  </Link>
                ))}
              </div>
            )}

            {produtos.length > 0 && materiasPrimas.length > 0 && <Separator />}

            {materiasPrimas.length > 0 && (
              <div className="p-2">
                <p className="text-xs font-medium text-muted-foreground px-2 py-1">
                  Matérias-Primas ({materiasPrimas.length})
                </p>
                {materiasPrimas.map((mp: any) => (
                  <Link
                    key={mp.id}
                    to="/home/materias-primas"
                    className="flex items-center justify-between p-2 rounded-md hover:bg-accent transition-colors"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <FlaskConical className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                      <span className="text-sm truncate">{mp.nome}</span>
                    </div>
                    <Badge variant="secondary" className="text-[10px] shrink-0 ml-2">
                      {mp.quantidade} {mp.unidade}
                    </Badge>
                  </Link>
                ))}
              </div>
            )}
          </ScrollArea>
        )}

        {totalAlerts > 0 && (
          <>
            <Separator />
            <div className="p-2">
              <Button
                variant="ghost"
                size="sm"
                className="w-full text-xs"
                asChild
              >
                <Link to="/home/estoque">Ver todos os alertas</Link>
              </Button>
            </div>
          </>
        )}
      </PopoverContent>
    </Popover>
  );
};