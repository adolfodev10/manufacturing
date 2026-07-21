import { Bell, Package, AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useEstoqueAlerts } from "@/hooks/useEstoqueAlerts";
import { useAuthStore } from "@/modules/services/store/auth-store";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useNavigate } from "react-router-dom";

export const NotificationBadge = () => {
    const { user } = useAuthStore();
    const navigate = useNavigate();
    const userRole = user?.role?.toUpperCase();

    const { data } = useEstoqueAlerts(userRole !== "OPERADOR");

    const totalAlerts = data?.total || 0;
    const produtos = data?.produtos || [];
    const materiasPrimas = data?.materiasPrimas || [];

    if (userRole === "OPERADOR" || totalAlerts === 0) {
        return (
            <Button variant="ghost" size="icon" className="relative">
                <Bell className="w-5 h-5 text-gray-500" />
            </Button>
        );
    }

    return (
        <Popover>
            <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                    <Bell className="w-5 h-5 text-gray-600" />
                    {totalAlerts > 0 && (
                        <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 bg-red-500 text-white text-[10px] rounded-full">
                            {totalAlerts}
                        </Badge>
                    )}
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-0" align="end">
                <div className="p-3 border-b bg-gradient-to-r from-red-50 to-orange-50">
                    <div className="flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-red-500" />
                        <h4 className="font-semibold text-sm">Alertas de Estoque</h4>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">
                        {totalAlerts} {totalAlerts === 1 ? "item" : "itens"} precisando de atenção
                    </p>
                </div>
                <ScrollArea className="max-h-[300px]">
                    {produtos.length > 0 && (
                        <div className="p-2">
                            <p className="text-xs font-medium text-orange-600 px-2 py-1">
                                🏷️ Produtos ({produtos.length})
                            </p>
                            {produtos.map((prod: any) => (
                                <div
                                    key={prod.id}
                                    className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg cursor-pointer"
                                    onClick={() => navigate("/home/estoque")}
                                >
                                    <div className="flex items-center gap-2">
                                        <Package className="w-3.5 h-3.5 text-orange-500" />
                                        <span className="text-sm truncate max-w-[150px]">{prod.nome}</span>
                                    </div>
                                    <Badge className="bg-orange-100 text-orange-700 text-[10px]">
                                        {prod.quantidade} un.
                                    </Badge>
                                </div>
                            ))}
                        </div>
                    )}

                    {materiasPrimas.length > 0 && (
                        <div className="p-2 border-t">
                            <p className="text-xs font-medium text-red-600 px-2 py-1">
                                🧪 Matérias-Primas ({materiasPrimas.length})
                            </p>
                            {materiasPrimas.map((mp: any) => (
                                <div
                                    key={mp.id}
                                    className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg cursor-pointer"
                                    onClick={() => navigate("/home/materias-primas")}
                                >
                                    <div className="flex items-center gap-2">
                                        <Package className="w-3.5 h-3.5 text-red-500" />
                                        <span className="text-sm truncate max-w-[150px]">{mp.nome}</span>
                                    </div>
                                    <Badge className="bg-red-100 text-red-700 text-[10px]">
                                        {mp.quantidade} {mp.unidade}
                                    </Badge>
                                </div>
                            ))}
                        </div>
                    )}
                </ScrollArea>
                <div className="p-2 border-t bg-gray-50">
                    <Button
                        variant="ghost"
                        size="sm"
                        className="w-full text-xs text-violet-600"
                        onClick={() => navigate("/home/estoque")}
                    >
                        Ver todos os alertas
                    </Button>
                </div>
            </PopoverContent>
        </Popover>
    );
};