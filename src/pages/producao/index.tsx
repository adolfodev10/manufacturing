import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
    Factory,
    Beaker,
    PlusCircle,
    Clock,
    User,
    Package,
    FlaskConical,
    LoaderCircle,
} from "lucide-react";
import { useState } from "react";
import { api } from "@/modules/services/api/axios";

export const Producao = () => {
    const [showForm, setShowForm] = useState(false);

    const { data: producoes, isLoading } = useQuery({
        queryKey: ["producoes"],
        queryFn: async () => {
            const response = await api.get("/producao/getAll");
            return response.data?.producoes || [];
        },
    });

    const { data: products } = useQuery({
        queryKey: ["products"],
        queryFn: async () => {
            const response = await api.get("/product/getAll");
            return response.data?.products || [];
        },
    });

    const totalLitrosHoje = producoes
        ?.filter((p: any) => {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const prodDate = new Date(p.data_producao);
            prodDate.setHours(0, 0, 0, 0);
            return prodDate.getTime() === today.getTime();
        })
        .reduce((sum: number, p: any) => sum + (p.quantidade || 0), 0);

    return (
        <div className="space-y-6 p-4 md:p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
                        Produção
                    </h1>
                    <p className="text-sm text-gray-600 mt-1">
                        Registo e controle de produção de bebidas
                    </p>
                </div>
                <Button
                    onClick={() => setShowForm(!showForm)}
                    className="bg-gradient-to-r from-blue-600 to-cyan-600"
                >
                    <PlusCircle className="w-4 h-4 mr-2" />
                    Nova Produção
                </Button>
            </div>

            {/* Cards de Resumo */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="border-0 shadow-sm bg-gradient-to-br from-blue-50 to-cyan-50">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-gray-600">Produções Hoje</p>
                                <p className="text-2xl font-bold text-blue-700">
                                    {totalLitrosHoje?.toLocaleString()} L
                                </p>
                            </div>
                            <Factory className="w-8 h-8 text-blue-400" />
                        </div>
                    </CardContent>
                </Card>

                <Card className="border-0 shadow-sm bg-gradient-to-br from-violet-50 to-purple-50">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-gray-600">Total de Lotes</p>
                                <p className="text-2xl font-bold text-violet-700">
                                    {producoes?.length || 0}
                                </p>
                            </div>
                            <Beaker className="w-8 h-8 text-violet-400" />
                        </div>
                    </CardContent>
                </Card>

                <Card className="border-0 shadow-sm bg-gradient-to-br from-green-50 to-emerald-50">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-gray-600">Produtos em Produção</p>
                                <p className="text-2xl font-bold text-green-700">
                                    {products?.length || 0}
                                </p>
                            </div>
                            <Package className="w-8 h-8 text-green-400" />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Tabela de Produções */}
            <Card className="border-0 shadow-lg overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white">
                    <CardTitle className="flex items-center gap-2">
                        <FlaskConical className="w-5 h-5" />
                        Histórico de Produções
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                    {isLoading ? (
                        <div className="flex items-center justify-center h-64">
                            <LoaderCircle className="h-8 w-8 animate-spin text-blue-600" />
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader className="bg-gray-50">
                                    <TableRow>
                                        <TableHead className="text-xs">Data</TableHead>
                                        <TableHead className="text-xs">Produto</TableHead>
                                        <TableHead className="text-xs">Quantidade</TableHead>
                                        <TableHead className="text-xs">Responsável</TableHead>
                                        <TableHead className="text-xs">Matérias-Primas</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {producoes?.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={5} className="text-center py-12 text-gray-500">
                                                <Factory className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                                                <p>Nenhuma produção registada</p>
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        producoes?.map((prod: any) => (
                                            <TableRow key={prod.id} className="hover:bg-gray-50">
                                                <TableCell className="text-sm">
                                                    <div className="flex items-center gap-1">
                                                        <Clock className="w-3 h-3 text-gray-400" />
                                                        {format(new Date(prod.data_producao), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                                                    </div>
                                                </TableCell>
                                                <TableCell className="font-medium text-sm">
                                                    {prod.produto?.name_product || "N/A"}
                                                </TableCell>
                                                <TableCell>
                                                    <Badge className="bg-blue-100 text-blue-700 border-0">
                                                        {prod.quantidade} L
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-sm">
                                                    <div className="flex items-center gap-2">
                                                        <User className="w-3 h-3 text-gray-400" />
                                                        {prod.responsavel?.name || "Sistema"}
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-sm">
                                                    {prod.materiais?.length || 0} itens
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
};

export default Producao;