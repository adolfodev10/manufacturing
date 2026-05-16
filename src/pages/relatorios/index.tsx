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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { IProduct, ProductTotal } from "@/interfaces/routes/product";
import { vendaRoutes } from "@/modules/services/api/vendas";
import { useQuery } from "@tanstack/react-query";
import {
  Printer,
  Calendar,
  Clock,
  DollarSign,
  Package,
  BarChart3,
  Search,
  LoaderCircle,
  ShoppingBag,
  Sparkles,
  User,
} from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import {
  subDays,
  startOfDay,
  format,
  parseISO,
  isWithinInterval,
  startOfMonth,
  endOfMonth,
  startOfYear,
  endOfYear,
} from "date-fns";
import { ptBR } from "date-fns/locale";
import { DatePicker } from "@/components/ui/date-picker";

export const Relatorios = () => {
  const printRef = useRef<HTMLDivElement>(null);

  const [selectedPeriod, setSelectedPeriod] = useState<
    "today" | "week" | "month" | "year" | "custom"
  >("today");
  const [searchTerm, setSearchTerm] = useState("");
  const [customStartDate, setCustomStartDate] = useState<Date | undefined>();
  const [customEndDate, setCustomEndDate] = useState<Date | undefined>();
  const [selectedMonth, setSelectedMonth] = useState<string>(
    format(new Date(), "yyyy-MM"),
  );
  const [selectedYear, setSelectedYear] = useState<string>(
    format(new Date(), "yyyy"),
  );

  function getFormattedDate(date: Date | string | undefined): string {
    if (!date) return "";
    const parsedDate = typeof date === "string" ? parseISO(date) : date;
    return format(parsedDate, "dd/MM/yyyy");
  }

  function getDateTime(date: Date | string | undefined): string {
    if (!date) return "";
    const parsedDate = typeof date === "string" ? parseISO(date) : date;
    return format(parsedDate, "dd/MM/yyyy HH:mm");
  }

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
      case "today": {
        return items.filter((p) => {
          const saleDate = p.created_at ? parseISO(p.created_at) : null;
          if (!saleDate) return false;
          return startOfDay(saleDate) >= today;
        });
      }
      case "week": {
        const weekAgo = subDays(now, 7);
        return items.filter((p) => {
          const saleDate = p.created_at ? parseISO(p.created_at) : null;
          if (!saleDate) return false;
          return saleDate >= weekAgo;
        });
      }
      case "month": {
        const [year, month] = selectedMonth.split("-");
        const startMonth = startOfMonth(
          new Date(parseInt(year), parseInt(month) - 1),
        );
        const endMonth = endOfMonth(
          new Date(parseInt(year), parseInt(month) - 1),
        );
        return items.filter((p) => {
          const saleDate = p.created_at ? parseISO(p.created_at) : null;
          if (!saleDate) return false;
          return saleDate >= startMonth && saleDate <= endMonth;
        });
      }
      case "year": {
        const startYear = startOfYear(new Date(parseInt(selectedYear), 0));
        const endYear = endOfYear(new Date(parseInt(selectedYear), 0));
        return items.filter((p) => {
          const saleDate = p.created_at ? parseISO(p.created_at) : null;
          if (!saleDate) return false;
          return saleDate >= startYear && saleDate <= endYear;
        });
      }
      case "custom": {
        if (customStartDate && customEndDate) {
          return items.filter((p) => {
            const saleDate = p.created_at ? parseISO(p.created_at) : null;
            if (!saleDate) return false;
            return isWithinInterval(saleDate, {
              start: startOfDay(customStartDate),
              end: startOfDay(customEndDate),
            });
          });
        }
        return items;
      }
      default:
        return items;
    }
  };

  const groupProductsByDate = (items: IProduct[]) => {
    return items.reduce((acc: Record<string, IProduct[]>, item) => {
      const dateKey = item.created_at
        ? format(parseISO(item.created_at), "yyyy-MM-dd")
        : "data-desconhecida";
      if (!acc[dateKey]) {
        acc[dateKey] = [];
      }
      acc[dateKey].push(item);
      return acc;
    }, {});
  };

  const handlePrintPDF = () => {
    if (!products || products.length === 0) {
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
      let periodoTexto = "";
      switch (selectedPeriod) {
        case "today":
          periodoTexto = "Hoje";
          break;
        case "week":
          periodoTexto = "Últimos 7 dias";
          break;
        case "month":
          periodoTexto = `Mês: ${format(parseISO(`${selectedMonth}-01`), "MMMM yyyy", { locale: ptBR })}`;
          break;
        case "year":
          periodoTexto = `Ano: ${selectedYear}`;
          break;
        case "custom":
          periodoTexto = `${customStartDate ? getFormattedDate(customStartDate) : ""} a ${customEndDate ? getFormattedDate(customEndDate) : ""}`;
          break;
      }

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
          <h2>Relatório de Vendas</h2>
          <p>Período: ${periodoTexto}</p>
          <p>Data de emissão: ${format(new Date(), "dd/MM/yyyy")} às ${format(new Date(), "HH:mm:ss")}</p>
          ${content}
          <div class="total-container">
             Total: ${total.toLocaleString("pt-PT", {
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
  const totalReceita =
    filteredProducts?.reduce((acc: number, p: ProductTotal) => {
      return acc + (parseFloat(p.price) || 0) * (parseFloat(p.quantity) || 0);
    }, 0) || 0;
  const totalItens =
    filteredProducts?.reduce((acc: number, p: ProductTotal) => {
      return acc + (parseFloat(p.quantity) || 0);
    }, 0) || 0;

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) =>
    (currentYear - i).toString(),
  );

  const months = [
    "Janeiro",
    "Fevereiro",
    "Março",
    "Abril",
    "Maio",
    "Junho",
    "Julho",
    "Agosto",
    "Setembro",
    "Outubro",
    "Novembro",
    "Dezembro",
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoaderCircle className="h-8 w-8 animate-spin text-violet-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      {/* Header com status do caixa */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
            Relatórios
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Visualize vendas e gerencie o fechamento do caixa
          </p>
        </div>
        <div className="flex gap-2">
          {filteredProducts.length > 0 && (
            <Button
              onClick={handlePrintPDF}
              className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700"
            >
              <Printer className="w-4 h-4 mr-2" />
              Imprimir Relatório
            </Button>
          )}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-0 shadow-sm bg-gradient-to-br from-white to-violet-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Total de Vendas</p>
                <p className="text-2xl font-bold text-violet-700">
                  {totalVendas}
                </p>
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

      {/* Filters Avançados */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="space-y-4">
            <Tabs
              value={selectedPeriod}
              onValueChange={(v: string) => setSelectedPeriod(v as any)}
            >
              <TabsList className="grid grid-cols-5 w-full">
                <TabsTrigger value="today" className="text-xs">
                  <Calendar className="w-3 h-3 mr-2" />
                  Hoje
                </TabsTrigger>
                <TabsTrigger value="week" className="text-xs">
                  <Calendar className="w-3 h-3 mr-2" />
                  Semana
                </TabsTrigger>
                <TabsTrigger value="month" className="text-xs">
                  <Calendar className="w-3 h-3 mr-2" />
                  Mês
                </TabsTrigger>
                <TabsTrigger value="year" className="text-xs">
                  <Calendar className="w-3 h-3 mr-2" />
                  Ano
                </TabsTrigger>
                <TabsTrigger value="custom" className="text-xs">
                  <Calendar className="w-3 h-3 mr-2" />
                  Personalizado
                </TabsTrigger>
              </TabsList>
            </Tabs>

            {/* Seletores específicos por período */}
            {selectedPeriod === "month" && (
              <div className="flex gap-2">
                <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Selecione o mês" />
                  </SelectTrigger>
                  <SelectContent>
                    {months.map((month, index) => (
                      <SelectItem
                        key={month}
                        value={`${currentYear}-${String(index + 1).padStart(2, "0")}`}
                      >
                        {month} {currentYear}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {selectedPeriod === "year" && (
              <div className="flex gap-2">
                <Select value={selectedYear} onValueChange={setSelectedYear}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Selecione o ano" />
                  </SelectTrigger>
                  <SelectContent>
                    {years.map((year) => (
                      <SelectItem key={year} value={year}>
                        {year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {selectedPeriod === "custom" && (
              <div className="flex gap-2">
                <DatePicker
                  date={customStartDate}
                  setDate={setCustomStartDate}
                  placeholder="Data inicial"
                />
                <DatePicker
                  date={customEndDate}
                  setDate={setCustomEndDate}
                  placeholder="Data final"
                />
              </div>
            )}

            <div className="relative">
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

      {/* Empty State e Listagem de Vendas */}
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
                    : selectedPeriod === "month"
                      ? `Nenhuma venda registrada em ${months[parseInt(selectedMonth.split("-")[1]) - 1]}.`
                      : selectedPeriod === "year"
                        ? `Nenhuma venda registrada em ${selectedYear}.`
                        : "Nenhuma venda registrada no período selecionado."}
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div ref={printRef} className="space-y-6">
          {Object.entries(grouped)
            .filter(([_, group]) => {
              if (!searchTerm) return true;
              return group.some((p) =>
                p?.name_product?.toLowerCase().includes(searchTerm.toLowerCase())
              );
            })
            .map(([date, group]) => {
              const filteredGroup = group.filter((p) =>
                p?.name_product?.toLowerCase().includes(searchTerm.toLowerCase())
              );

              if (searchTerm && filteredGroup.length === 0) return null;

              const groupTotal = group.reduce((acc, p) => {
                return (
                  acc + (parseFloat(p.price) || 0) * (parseFloat(p.quantity) || 0)
                );
              }, 0);

              const isToday = date === format(new Date(), "yyyy-MM-dd");

              return (
                <Card
                  key={`group-${date}`}
                  className="border-0 shadow-lg overflow-hidden"
                >
                  <CardHeader className="bg-gradient-to-r from-violet-50 to-purple-50 border-b">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-violet-600" />
                        <CardTitle className="text-lg">
                          {isToday ? "Hoje" : getFormattedDate(parseISO(date))}
                        </CardTitle>
                        {isToday && (
                          <Badge className="bg-violet-100 text-violet-700 border-0">
                            <Sparkles className="w-3 h-3 mr-1" />
                            Atual
                          </Badge>
                        )}
                      </div>
                      <Badge className="bg-green-100 text-green-700 border-0 text-sm px-3 py-1">
                        {group.length} {group.length === 1 ? "venda" : "vendas"} •{" "}
                        {groupTotal.toLocaleString("pt-PT", {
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
                          <TableHead className="text-xs font-semibold text-gray-600">
                            Operador
                          </TableHead>
                          <TableHead className="text-xs font-semibold text-gray-600">
                            Produto
                          </TableHead>
                          <TableHead className="text-xs font-semibold text-gray-600">
                            Categoria
                          </TableHead>
                          <TableHead className="text-xs font-semibold text-gray-600">
                            Preço
                          </TableHead>
                          <TableHead className="text-xs font-semibold text-gray-600">
                            Qtd
                          </TableHead>
                          <TableHead className="text-xs font-semibold text-gray-600">
                            Expiração
                          </TableHead>
                          <TableHead className="text-xs font-semibold text-gray-600">
                            Vendido em
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredGroup.map((p) => (
                          <TableRow
                            key={p.id_product}
                            className="hover:bg-gray-50 transition-colors"
                          >
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <div className="p-1 bg-violet-100 rounded">
                                  <User className="w-3 h-3 text-violet-600" />
                                </div>
                                <span className="font-medium">
                                  {p.user?.name}
                                </span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <div className="p-1 bg-violet-100 rounded">
                                  <Package className="w-3 h-3 text-violet-600" />
                                </div>
                                <span className="font-medium">
                                  {p.name_product}
                                </span>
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
                                {p.date_validate
                                  ? getFormattedDate(p.date_validate)
                                  : "-"}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1 text-sm text-gray-600">
                                <Clock className="w-3 h-3" />
                                {p.created_at ? getDateTime(p.created_at) : "-"}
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
                  {selectedPeriod === "today"
                    ? "hoje"
                    : selectedPeriod === "week"
                      ? "nos últimos 7 dias"
                      : selectedPeriod === "month"
                        ? `em ${months[parseInt(selectedMonth.split("-")[1]) - 1]}`
                        : selectedPeriod === "year"
                          ? `em ${selectedYear}`
                          : "no período selecionado"}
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