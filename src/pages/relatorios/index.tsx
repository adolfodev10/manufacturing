import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { IProduct, ProductTotal } from "@/interfaces/routes/product";
import { vendaRoutes } from "@/modules/services/api/vendas";
import { useQuery } from "@tanstack/react-query";
import { 
  Eye, 
  Printer, 
  Calendar, 
  Clock, 
  DollarSign, 
  Package, 
  TrendingUp,
  TrendingDown,
  BarChart3,
  PieChart,
  Download,
  Filter,
  Search,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  XCircle,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { format, subDays, startOfDay, endOfDay } from "date-fns";
import { ptBR } from "date-fns/locale";

export const Relatorios = () => {
  const printRef = useRef<HTMLDivElement>(null);
  const [selectedPeriod, setSelectedPeriod] = useState<"today" | "week" | "month">("today");
  const [searchTerm, setSearchTerm] = useState("");

  const groupProductsByDate = (p: IProduct[]) => {
    return p.reduce((acc: Record<string, IProduct[]>, p) => {
      const dateKey = new Date(p.created_at)
        .toLocaleDateString("pt-AO")
        .slice(0, 10);
      if (!acc[dateKey]) {
        acc[dateKey] = [];
      }
      acc[dateKey].push(p);
      return acc;
    }, {});
  };

  const { data: products, isLoading } = useQuery({
    queryKey: ["produtos"],
    queryFn: async () => {
      const response = await vendaRoutes.getAll();
      return response;
    },
  });

  const filterByPeriod = (items: IProduct[]) => {
    const now = new Date();
    const today = startOfDay(now);
    
    switch (selectedPeriod) {
      case "today":
        return items.filter(p => new Date(p.created_at) >= today);
      case "week":
        const weekAgo = subDays(now, 7);
        return items.filter(p => new Date(p.created_at) >= weekAgo);
      case "month":
        const monthAgo = subDays(now, 30);
        return items.filter(p => new Date(p.created_at) >= monthAgo);
      default:
        return items;
    }
  };

  const handlePrintPDF = () => {
    if (!products || products?.length === 0) {
      toast.error("Sem relatório disponível");
      return;
    }

    const total = products.reduce((acc: number, p: ProductTotal) => {
      const price: number = parseFloat(p.price) ?? 0;
      const quantity: number = parseFloat(p.quantity) ?? 0;
      return acc + price * quantity;
    }, 0);

    const content = printRef.current?.innerHTML || "";
    const printWindow = window.open("", "", "width=1000,height=700");

    if (printWindow) {
      printWindow.document.writeln(`
        <html>
        <head>
          <title>Relatório de Vendas</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            h2 { color: #333; border-bottom: 2px solid #8b5cf6; padding-bottom: 10px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 10px; font-size: 12px; }
            #acao { display:none; }
            th { background-color: #f8f9fa; font-weight: 600; }
            .total-container { 
              margin-top: 30px; 
              padding: 15px; 
              background-color: #f8f9fa; 
              border-radius: 8px; 
              font-size: 16px; 
              font-weight: bold; 
              text-align: right;
            }
            .date-group { 
              margin-top: 20px; 
              padding: 10px; 
              background-color: #f3f4f6; 
              border-radius: 6px; 
            }
          </style>
        </head>
        <body>
          <h2>📊 Relatório de Vendas</h2>
          <p>Período: ${selectedPeriod === "today" ? "Hoje" : selectedPeriod === "week" ? "Últimos 7 dias" : "Últimos 30 dias"}</p>
          <p>Data de emissão: ${new Date().toLocaleDateString("pt-AO")} às ${new Date().toLocaleTimeString("pt-AO")}</p>
          ${content}
          <div class="total-container">
            💰 Total: ${total.toLocaleString("pt-PT", {
              style: "currency",
              currency: "AOA",
            })}
          </div>
        </body>
        </html>
      `);

      printWindow.document.close();
      printWindow.focus();
      printWindow.print();
      printWindow.close();
    }
  };

  const filteredProducts = products ? filterByPeriod(products) : [];
  const grouped = filteredProducts ? groupProductsByDate(filteredProducts) : {};

  const totalVendas = filteredProducts?.length || 0;
  const totalReceita = filteredProducts?.reduce((acc: number, p: ProductTotal) => {
    return acc + (parseFloat(p.price) || 0) * (parseFloat(p.quantity) || 0);
  }, 0) || 0;
  const totalItens = filteredProducts?.reduce((acc: number, p: ProductTotal) => {
    return acc + (parseFloat(p.quantity) || 0);
  }, 0) || 0;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoaderCircle className="h-8 w-8 animate-spin text-violet-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
            Relatórios
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Visualize e analise as vendas do sistema
          </p>
        </div>
        {filteredProducts.length > 0 && (
          <Button
            onClick={handlePrintPDF}
            className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white shadow-lg shadow-violet-200"
          >
            <Printer className="w-4 h-4 mr-2" />
            Imprimir Relatório
          </Button>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-0 shadow-sm bg-gradient-to-br from-white to-violet-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Total de Vendas</p>
                <p className="text-2xl font-bold text-violet-700">{totalVendas}</p>
              </div>
              <div className="p-2 bg-violet-100 rounded-lg">
                <ShoppingBag className="w-5 h-5 text-violet-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-gradient-to-br from-white to-green-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Receita Total</p>
                <p className="text-2xl font-bold text-green-700">
                  {totalReceita.toLocaleString("pt-PT", {
                    style: "currency",
                    currency: "AOA",
                    maximumFractionDigits: 0,
                  })}
                </p>
              </div>
              <div className="p-2 bg-green-100 rounded-lg">
                <DollarSign className="w-5 h-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-gradient-to-br from-white to-blue-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Itens Vendidos</p>
                <p className="text-2xl font-bold text-blue-700">{totalItens}</p>
              </div>
              <div className="p-2 bg-blue-100 rounded-lg">
                <Package className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <Tabs value={selectedPeriod} onValueChange={(v: any) => setSelectedPeriod(v)} className="flex-1">
              <TabsList className="grid grid-cols-3 w-full sm:w-auto">
                <TabsTrigger value="today" className="text-xs">
                  <Calendar className="w-3 h-3 mr-2" />
                  Hoje
                </TabsTrigger>
                <TabsTrigger value="week" className="text-xs">
                  <Calendar className="w-3 h-3 mr-2" />
                  Últimos 7 dias
                </TabsTrigger>
                <TabsTrigger value="month" className="text-xs">
                  <Calendar className="w-3 h-3 mr-2" />
                  Últimos 30 dias
                </TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Pesquisar produtos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 border-0 shadow-sm bg-white focus-visible:ring-violet-500"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Empty State */}
      {filteredProducts.length === 0 ? (
        <Card className="border-0 shadow-lg">
          <CardContent className="p-12">
            <div className="flex flex-col items-center text-center">
              <div className="p-4 bg-gray-100 rounded-full mb-4">
                <BarChart3 className="w-12 h-12 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Nenhum relatório disponível
              </h3>
              <p className="text-sm text-gray-500 max-w-md">
                {selectedPeriod === "today" 
                  ? "Nenhuma venda registrada hoje." 
                  : selectedPeriod === "week"
                  ? "Nenhuma venda registrada nos últimos 7 dias."
                  : "Nenhuma venda registrada nos últimos 30 dias."}
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div ref={printRef} className="space-y-6">
          {Object.entries(grouped).map(([date, group]) => {
            const groupTotal = group.reduce((acc, p) => {
              return acc + (parseFloat(p.price) || 0) * (parseFloat(p.quantity) || 0);
            }, 0);

            const isToday = date === new Date().toLocaleDateString("pt-AO");

            return (
              <Card key={date} className="border-0 shadow-lg overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-violet-50 to-purple-50 border-b">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-violet-600" />
                      <CardTitle className="text-lg">
                        {isToday ? "Hoje" : date}
                      </CardTitle>
                      {isToday && (
                        <Badge className="bg-violet-100 text-violet-700 border-0">
                          <Sparkles className="w-3 h-3 mr-1" />
                          Atual
                        </Badge>
                      )}
                    </div>
                    <Badge className="bg-green-100 text-green-700 border-0 text-sm px-3 py-1">
                      {group.length} {group.length === 1 ? "venda" : "vendas"} • {groupTotal.toLocaleString("pt-PT", {
                        style: "currency",
                        currency: "AOA",
                      })}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader className="bg-gray-50">
                      <TableRow>
                        <TableHead className="text-xs font-semibold text-gray-600">Produto</TableHead>
                        <TableHead className="text-xs font-semibold text-gray-600">Categoria</TableHead>
                        <TableHead className="text-xs font-semibold text-gray-600">Preço</TableHead>
                        <TableHead className="text-xs font-semibold text-gray-600">Qtd</TableHead>
                        <TableHead className="text-xs font-semibold text-gray-600">Expiração</TableHead>
                        <TableHead className="text-xs font-semibold text-gray-600">Vendido em</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {group
                        .filter(p => p.name_product.toLowerCase().includes(searchTerm.toLowerCase()))
                        .map((p) => (
                          <TableRow key={p.id_product} className="hover:bg-gray-50 transition-colors">
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <div className="p-1 bg-violet-100 rounded">
                                  <Package className="w-3 h-3 text-violet-600" />
                                </div>
                                <span className="font-medium">{p.name_product}</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" className="bg-gray-50">
                                {p.category}
                              </Badge>
                            </TableCell>
                            <TableCell className="font-medium">
                              {parseFloat(p.price).toLocaleString("pt-PT", {
                                style: "currency",
                                currency: "AOA",
                              })}
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" className="bg-gray-50">
                                {p.quantity}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1 text-sm text-gray-600">
                                <Calendar className="w-3 h-3" />
                                {new Date(p.date_validate).toLocaleDateString("pt-PT")}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1 text-sm text-gray-600">
                                <Clock className="w-3 h-3" />
                                {new Date(p.updated_at).toLocaleDateString("pt-PT")} às{" "}
                                {new Date(p.updated_at).toLocaleTimeString("pt-AO", {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Summary Card */}
      {filteredProducts.length > 0 && (
        <Card className="border-0 shadow-lg bg-gradient-to-br from-violet-600 to-purple-600 text-white">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-1">
                <p className="text-sm text-violet-100">Total de Vendas</p>
                <p className="text-2xl font-bold">{totalVendas}</p>
                <p className="text-xs text-violet-200">
                  {selectedPeriod === "today" ? "hoje" : selectedPeriod === "week" ? "nos últimos 7 dias" : "nos últimos 30 dias"}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-violet-100">Receita Total</p>
                <p className="text-2xl font-bold">
                  {totalReceita.toLocaleString("pt-PT", {
                    style: "currency",
                    currency: "AOA",
                    maximumFractionDigits: 0,
                  })}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-violet-100">Média por Venda</p>
                <p className="text-2xl font-bold">
                  {(totalReceita / totalVendas || 0).toLocaleString("pt-PT", {
                    style: "currency",
                    currency: "AOA",
                    maximumFractionDigits: 0,
                  })}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};