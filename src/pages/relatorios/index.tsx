import { useCallback, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  format,
  parseISO,
  subDays,
  startOfWeek,
  eachDayOfInterval,
  addDays,
  startOfDay,
  endOfDay,
  startOfMonth,
  endOfMonth,
  addMonths,
  subMonths,
} from "date-fns";
import { ptBR } from "date-fns/locale";
import { toast } from "sonner";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { DatePicker } from "@/components/ui/date-picker";

import {
  BarChart3,
  Calendar,
  CalendarDays,
  DollarSign,
  FileText,
  LoaderCircle,
  Package,
  Printer,
  RefreshCw,
  ShoppingBag,
  TrendingUp,
  User,
  Clock,
  CheckCircle,
  Download,
  Eye,
  FileCheck,
  FileX,
  Sparkles,
  Search,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { vendaRoutes } from "@/modules/services/api/vendas";
import { useAuthStore } from "@/modules/services/store/auth-store";

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

interface ProductTotal {
  id?: string;
  id_product?: string;
  name_product: string;
  price: string;
  quantity: string;
  category: string;
  created_at?: string;
  date_validate?: string;
  user?: { name: string };
  operador?: string;
  operador_nome?: string;
  operador_id?: string;
}

interface FaturaLocal {
  id?: string;
  numero: string;
  dataEmissao: string | Date;
  cliente: {
    nome: string;
    nif?: string;
    endereco?: string;
    telefone?: string;
    email?: string;
    codigoCliente?: string;
  };
  empresa: {
    nome: string;
    nif: string;
    endereco: string;
    telefone: string;
    email?: string;
  };
  itens: {
    codigo?: string;
    descricao: string;
    quantidade: number;
    precoUnitario: number;
    valor: number;
    imposto: number;
    total: number;
    taxaIVA?: number;
  }[];
  totais: {
    semImpostos: number;
    impostos: number;
    descontos: number;
    totalPagar: number;
  };
  formaPagamento: string;
  operador: string;
  hashFiscal?: string;
  qrCodeData?: string;
  status: string;
  statusAGT?: string;
  observacoes?: string;
  faturaOriginal?: string;
}

interface SaftPeriod {
  id: string;
  periodo: string;
  dataExportacao: string;
  numFaturas: number;
  total: number;
  status: "valido" | "pendente" | "erro";
  operador: string;
}

/** Linha do relatório (diário ou mensal). O nome "day" ou "week" foi unificado. */
interface RelatorioRow {
  label: string;   // dia da semana (semanal) ou "Semana N" (mensal)
  date: string;    // dd/MM/yyyy
  isoDate: string; // yyyy-MM-dd (chave)
  calls: number;
  targetCalls: number;
  sales: number;
  targetSales: number;
  salesRate: number;
  revenue: number;
  targetRevenue: number;
}

type PeriodKey = "today" | "week" | "month" | "year" | "custom";
type MainTab = "semanal" | "balancete" | "relatorios" | "saft";

/* -------------------------------------------------------------------------- */
/*                                  Constants                                 */
/* -------------------------------------------------------------------------- */

const EMPRESA = {
  nome: "EKO - COMÉRCIO GERAL (SU), LDA",
  endereco1: "Rua Bairro Tala Hady, Nº A",
  endereco2: "Município do Cazenga - LUANDA, ANGOLA",
  telefone: "+244 923 456 789",
  email: "eko.comercial@eko.ao",
  nif: "5003862524",
};

const MONTHS = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

const CURRENCY_FMT = new Intl.NumberFormat("pt-PT", {
  style: "currency",
  currency: "AOA",
  maximumFractionDigits: 0,
});

const CURRENCY_FMT_FULL = new Intl.NumberFormat("pt-PT", {
  style: "currency",
  currency: "AOA",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/* -------------------------------------------------------------------------- */
/*                                  Helpers                                   */
/* -------------------------------------------------------------------------- */

const money = (v: number) => CURRENCY_FMT.format(Number(v) || 0);
const moneyFull = (v: number) => CURRENCY_FMT_FULL.format(Number(v) || 0);

const fmtDate = (date: string | Date) => {
  const d = typeof date === "string" ? parseISO(date) : date;
  return format(d, "dd/MM/yyyy");
};

const fmtDateTime = (date: string | Date) => {
  const d = typeof date === "string" ? parseISO(date) : date;
  return format(d, "dd/MM/yyyy HH:mm");
};

const parseMoney = (v: string | number | undefined) =>
  parseFloat(String(v ?? 0)) || 0;

const getOperadorNome = (venda: ProductTotal): string => {
  if (venda?.user?.name) return venda.user.name;
  if (venda?.operador_nome) return venda.operador_nome;
  if (venda?.operador) return venda.operador;
  if (venda?.operador_id) {
    const id = venda.operador_id;
    try {
      const raw = localStorage.getItem(`user-${id}`);
      if (raw) {
        const parsed = JSON.parse(raw);
        return parsed?.name || id;
      }
    } catch {
      /* ignore */
    }
    return id;
  }
  return "Sistema";
};

/** Retorna um intervalo [start, end] com base no período seleccionado. */
function getPeriodRange(
  period: PeriodKey,
  opts: {
    selectedMonth: string;
    selectedYear: string;
    customStartDate?: Date;
    customEndDate?: Date;
  },
): { start: Date; end: Date } {
  const now = new Date();
  switch (period) {
    case "today":
      return { start: startOfDay(now), end: endOfDay(now) };
    case "week":
      return { start: startOfDay(subDays(now, 6)), end: endOfDay(now) };
    case "month": {
      const [y, m] = opts.selectedMonth.split("-").map(Number);
      const start = new Date(y, m - 1, 1);
      return { start, end: endOfDay(endOfMonth(start)) };
    }
    case "year": {
      const y = parseInt(opts.selectedYear, 10);
      return { start: new Date(y, 0, 1), end: endOfDay(new Date(y, 11, 31)) };
    }
    case "custom":
      if (opts.customStartDate && opts.customEndDate) {
        return {
          start: startOfDay(opts.customStartDate),
          end: endOfDay(opts.customEndDate),
        };
      }
      return { start: new Date(1970, 0, 1), end: endOfDay(now) };
  }
}

/* -------------------------------------------------------------------------- */
/*                                  Component                                 */
/* -------------------------------------------------------------------------- */

export const Relatorios = () => {
  const user = useAuthStore();

  const [activeMainTab, setActiveMainTab] = useState<MainTab>("semanal");
  const [selectedPeriod, setSelectedPeriod] = useState<PeriodKey>("today");
  const [customStartDate, setCustomStartDate] = useState<Date | undefined>();
  const [customEndDate, setCustomEndDate] = useState<Date | undefined>();
  const [selectedMonth, setSelectedMonth] = useState<string>(
    format(new Date(), "yyyy-MM"),
  );
  const [selectedYear, setSelectedYear] = useState<string>(
    format(new Date(), "yyyy"),
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [isExportingSaft, setIsExportingSaft] = useState(false);
  const [showSaftDetails, setShowSaftDetails] = useState(false);
  const [selectedSaft, setSelectedSaft] = useState<SaftPeriod | null>(null);
  const [selectedWeekStart, setSelectedWeekStart] = useState<Date>(
    startOfWeek(new Date(), { weekStartsOn: 1 }),
  );
  const [selectedBalanceMonth, setSelectedBalanceMonth] = useState<Date>(
    startOfMonth(new Date()),
  );
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  const { data: products, refetch } = useQuery({
    queryKey: ["produtos"],
    queryFn: () => vendaRoutes.getAll(),
  });

  /* --------------------------- Period range memo -------------------------- */

  const periodRange = useMemo(
    () =>
      getPeriodRange(selectedPeriod, {
        selectedMonth,
        selectedYear,
        customStartDate,
        customEndDate,
      }),
    [selectedPeriod, selectedMonth, selectedYear, customStartDate, customEndDate],
  );

  /* ----------------------- Filtered products (memo) ----------------------- */

  const filterByRange = useCallback(
    (items: ProductTotal[] | undefined, start: Date, end: Date) => {
      if (!items) return [];
      return items.filter((p) => {
        if (!p.created_at) return false;
        const d = parseISO(p.created_at);
        return d >= start && d <= end;
      });
    },
    [],
  );

  const filteredProducts = useMemo(
    () => filterByRange(products, periodRange.start, periodRange.end),
    [products, filterByRange, periodRange],
  );

  const grouped = useMemo(() => {
    return filteredProducts.reduce<Record<string, ProductTotal[]>>((acc, item) => {
      const key = item.created_at
        ? format(parseISO(item.created_at), "yyyy-MM-dd")
        : "data-desconhecida";
      (acc[key] ||= []).push(item);
      return acc;
    }, {});
  }, [filteredProducts]);

  /* ------------------------------ Invoices ------------------------------- */

  const faturasParaSaft = useMemo<FaturaLocal[]>(() => {
    let faturas: FaturaLocal[] = [];
    try {
      faturas = JSON.parse(localStorage.getItem("invoices") || "[]");
    } catch {
      faturas = [];
    }
    return faturas.filter((f) => {
      const d = new Date(f.dataEmissao);
      if (isNaN(d.getTime())) return false;
      return d >= periodRange.start && d <= periodRange.end;
    });
  }, [periodRange]);

  const saftHistory = useMemo<SaftPeriod[]>(() => {
    const list: SaftPeriod[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key?.startsWith("saft-")) continue;
      try {
        const parsed = JSON.parse(localStorage.getItem(key) || "{}");
        if (parsed?.id) list.push(parsed);
      } catch {
        /* ignore malformed */
      }
    }
    return list.sort(
      (a, b) =>
        new Date(b.dataExportacao).getTime() -
        new Date(a.dataExportacao).getTime(),
    );
  }, []);

  /* ------------------------------ Aggregates ------------------------------ */

  const totals = useMemo(() => {
    let receita = 0;
    let itens = 0;
    for (const p of filteredProducts) {
      const price = parseMoney(p.price);
      const qty = parseMoney(p.quantity);
      receita += price * qty;
      itens += qty;
    }
    const vendas = filteredProducts.length;
    return {
      vendas,
      receita,
      itens,
      ticketMedio: vendas > 0 ? receita / vendas : 0,
    };
  }, [filteredProducts]);

  /* --------------------------- Weekly report data ------------------------- */

  const semanalData = useMemo<RelatorioRow[]>(() => {
    const days = eachDayOfInterval({
      start: selectedWeekStart,
      end: addDays(selectedWeekStart, 6),
    });
    const byDay = new Map<string, ProductTotal[]>();
    for (const p of products ?? []) {
      if (!p.created_at) continue;
      const key = format(parseISO(p.created_at), "yyyy-MM-dd");
      const arr = byDay.get(key);
      if (arr) arr.push(p);
      else byDay.set(key, [p]);
    }
    return days.map((day) => {
      const iso = format(day, "yyyy-MM-dd");
      const list = byDay.get(iso) ?? [];
      const revenue = list.reduce(
        (acc, p) => acc + parseMoney(p.price) * parseMoney(p.quantity),
        0,
      );
      return {
        label: format(day, "EEEE", { locale: ptBR }),
        date: format(day, "dd/MM/yyyy"),
        isoDate: iso,
        calls: list.length,
        targetCalls: 0,
        sales: list.length,
        targetSales: 0,
        salesRate: list.length > 0 ? 100 : 0,
        revenue,
        targetRevenue: 0,
      };
    });
  }, [products, selectedWeekStart]);

  /* -------------------------- Monthly report data ------------------------- */
  /*  FIX: agora itera DIAS do mês seleccionado (antes iterava meses).        */

  const balanceteData = useMemo<RelatorioRow[]>(() => {
    const start = startOfMonth(selectedBalanceMonth);
    const end = endOfMonth(selectedBalanceMonth);
    const days = eachDayOfInterval({ start, end });

    const byDay = new Map<string, ProductTotal[]>();
    for (const p of products ?? []) {
      if (!p.created_at) continue;
      const key = format(parseISO(p.created_at), "yyyy-MM-dd");
      const arr = byDay.get(key);
      if (arr) arr.push(p);
      else byDay.set(key, [p]);
    }

    return days.map((day) => {
      const iso = format(day, "yyyy-MM-dd");
      const list = byDay.get(iso) ?? [];
      const revenue = list.reduce(
        (acc, p) => acc + parseMoney(p.price) * parseMoney(p.quantity),
        0,
      );
      return {
        label: format(day, "EEEE", { locale: ptBR }),
        date: format(day, "dd/MM/yyyy"),
        isoDate: iso,
        calls: list.length,
        targetCalls: 0,
        sales: list.length,
        targetSales: 0,
        salesRate: list.length > 0 ? 100 : 0,
        revenue,
        targetRevenue: 0,
      };
    });
  }, [products, selectedBalanceMonth]);

  const balanceteTotals = useMemo(() => {
    let sales = 0;
    let revenue = 0;
    let items = 0;
    for (const row of balanceteData) {
      sales += row.sales;
      revenue += row.revenue;
    }
    // Itens vendidos no mês:
    const start = startOfMonth(selectedBalanceMonth);
    const end = endOfMonth(selectedBalanceMonth);
    const inMonth = filterByRange(products, start, end);
    for (const p of inMonth) items += parseMoney(p.quantity);
    return {
      sales,
      revenue,
      items,
      ticketMedio: sales > 0 ? revenue / sales : 0,
      daysWithSales: balanceteData.filter((d) => d.sales > 0).length,
    };
  }, [balanceteData, products, selectedBalanceMonth, filterByRange]);

  const semanalTotals = useMemo(() => {
    let sales = 0;
    let revenue = 0;
    for (const d of semanalData) {
      sales += d.sales;
      revenue += d.revenue;
    }
    return {
      sales,
      revenue,
      averageDaily: sales / 7,
      ticketMedio: sales > 0 ? revenue / sales : 0,
      daysWithSales: semanalData.filter((d) => d.sales > 0).length,
    };
  }, [semanalData]);

  const saftTotals = useMemo(
    () => ({
      faturas: faturasParaSaft.length,
      valor: faturasParaSaft.reduce(
        (acc, f) => acc + (f.totais?.totalPagar || 0),
        0,
      ),
    }),
    [faturasParaSaft],
  );

  /* -------------------------------- Actions ------------------------------- */

  const handleRefresh = () => {
    refetch();
    toast.success("Dados atualizados");
  };

  const handleExportSAFT = async () => {
    if (faturasParaSaft.length === 0) {
      toast.error("Sem faturas para exportar SAF-T neste período");
      return;
    }

    setIsExportingSaft(true);
    try {
      const xml = buildSaftXml(faturasParaSaft, periodRange.start, periodRange.end);

      // Download real do arquivo
      const blob = new Blob([xml], { type: "application/xml" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `SAFT_${format(periodRange.start, "yyyyMMdd")}_${format(
        periodRange.end,
        "yyyyMMdd",
      )}.xml`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      const record: SaftPeriod = {
        id: `saft-${Date.now()}`,
        periodo: describePeriod(selectedPeriod, selectedMonth, selectedYear),
        dataExportacao: new Date().toISOString(),
        numFaturas: faturasParaSaft.length,
        total: saftTotals.valor,
        status: "valido",
        operador: user?.user?.name || "Sistema",
      };
      localStorage.setItem(record.id, JSON.stringify(record));

      toast.success(`SAF-T exportado com ${faturasParaSaft.length} faturas!`);
    } catch (err) {
      console.error(err);
      toast.error("Erro ao exportar SAF-T");
    } finally {
      setIsExportingSaft(false);
    }
  };

  const handlePreviousWeek = () =>
    setSelectedWeekStart((d) => subDays(d, 7));
  const handleNextWeek = () => setSelectedWeekStart((d) => addDays(d, 7));
  const handleTodayWeek = () =>
    setSelectedWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }));

  const handlePrintVendas = () => {
    if (filteredProducts.length === 0) {
      toast.error("Sem vendas para imprimir neste período");
      return;
    }
    try {
      const html = buildVendasPrintHtml({
        filteredProducts,
        grouped,
        totals,
        periodLabel: describePeriod(selectedPeriod, selectedMonth, selectedYear),
        operator: user?.user?.name || "Sistema",
      });
      openPrintWindow(html, "Relatório de vendas enviado para impressão!");
    } catch (err) {
      console.error(err);
      toast.error("Erro ao gerar relatório");
    }
  };

  const generatePDF = () => {
    if (semanalData.length === 0) {
      toast.error("Sem dados para gerar relatório");
      return;
    }
    setIsGeneratingPDF(true);
    try {
      const html = buildSemanalPrintHtml({
        semanalData,
        totals: semanalTotals,
        totalItens: totals.itens,
        selectedWeekStart,
      });
      openPrintWindow(html, "Relatório enviado para impressão!");
    } catch (err) {
      console.error(err);
      toast.error("Erro ao gerar relatório");
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  /* ------------------------------- Derived ------------------------------- */

  const currentYear = new Date().getFullYear();
  const years = useMemo(
    () => Array.from({ length: 5 }, (_, i) => (currentYear - i).toString()),
    [currentYear],
  );

  /* ------------------------------- Renders ------------------------------- */

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 p-4 md:p-6 space-y-6">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent flex items-center gap-2">
            <BarChart3 className="w-7 h-7 text-violet-600" />
            Relatórios e Análises
          </h1>
          <p className="text-sm text-gray-500 mt-1 flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            Visualize vendas, relatórios semanais e exporte arquivos fiscais SAF-T
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            className="border-violet-200 hover:bg-violet-50"
          >
            <RefreshCw className="w-4 h-4 mr-2" /> Atualizar
          </Button>

          {activeMainTab === "semanal" && (
            <Button
              onClick={generatePDF}
              disabled={isGeneratingPDF}
              className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white shadow-lg shadow-violet-200"
            >
              {isGeneratingPDF ? (
                <LoaderCircle className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <FileText className="w-4 h-4 mr-2" />
              )}
              {isGeneratingPDF ? "Gerando..." : "Baixar Relatório"}
            </Button>
          )}

          {activeMainTab === "relatorios" && filteredProducts.length > 0 && (
            <Button
              onClick={handlePrintVendas}
              className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white shadow-lg shadow-violet-200"
            >
              <Printer className="w-4 h-4 mr-2" /> Imprimir
            </Button>
          )}

          {activeMainTab === "saft" && (
            <Button
              onClick={handleExportSAFT}
              disabled={isExportingSaft}
              className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-lg shadow-emerald-200"
            >
              {isExportingSaft ? (
                <LoaderCircle className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <FileText className="w-4 h-4 mr-2" />
              )}
              Exportar SAF-T
            </Button>
          )}
        </div>
      </div>

      {/* MAIN TABS */}
      <Tabs
        value={activeMainTab}
        onValueChange={(v) => setActiveMainTab(v as MainTab)}
        className="w-full"
      >
        <TabsList className="grid grid-cols-4 w-full max-w-3xl bg-white border shadow-sm rounded-xl p-1">
          <TabsTrigger
            value="semanal"
            className="rounded-lg data-[state=active]:bg-violet-600 data-[state=active]:text-white"
          >
            <Calendar className="w-4 h-4 mr-2" /> Semanal
          </TabsTrigger>
          <TabsTrigger
            value="balancete"
            className="rounded-lg data-[state=active]:bg-violet-600 data-[state=active]:text-white"
          >
            <FileText className="w-4 h-4 mr-2" /> Balancete
          </TabsTrigger>
          <TabsTrigger
            value="relatorios"
            className="rounded-lg data-[state=active]:bg-violet-600 data-[state=active]:text-white"
          >
            <BarChart3 className="w-4 h-4 mr-2" /> Vendas
          </TabsTrigger>
          <TabsTrigger
            value="saft"
            className="rounded-lg data-[state=active]:bg-violet-600 data-[state=active]:text-white"
          >
            <FileText className="w-4 h-4 mr-2" /> SAF-T
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {/* =================== SEMANAL =================== */}
      {activeMainTab === "semanal" && (
        <>
          <Card className="border-0 shadow-lg">
            <CardContent className="p-4 md:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handlePreviousWeek}
                    className="border-violet-200 hover:bg-violet-50"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <div className="text-center min-w-[200px]">
                    <p className="text-sm font-medium text-gray-700">
                      {format(selectedWeekStart, "dd/MM/yyyy")} -{" "}
                      {format(addDays(selectedWeekStart, 6), "dd/MM/yyyy")}
                    </p>
                    <p className="text-xs text-gray-400">
                      Semana {format(selectedWeekStart, "w", { locale: ptBR })}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleNextWeek}
                    className="border-violet-200 hover:bg-violet-50"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleTodayWeek}
                    className="text-xs text-violet-600 hover:bg-violet-50"
                  >
                    Hoje
                  </Button>
                </div>
                <Badge className="bg-violet-100 text-violet-700 border-0 text-sm px-4 py-2">
                  {semanalTotals.sales} vendas no período
                </Badge>
              </div>
            </CardContent>
          </Card>

          <MetricCards
            primary={{ label: "Total de Vendas", value: String(semanalTotals.sales), icon: <ShoppingBag className="w-6 h-6 text-violet-600" /> }}
            secondary={{ label: "Média Diária", value: semanalTotals.averageDaily.toFixed(1), icon: <TrendingUp className="w-6 h-6 text-emerald-600" /> }}
            tertiary={{ label: "Receita Total", value: money(semanalTotals.revenue), icon: <DollarSign className="w-6 h-6 text-blue-600" /> }}
            quaternary={{ label: "Ticket Médio", value: money(semanalTotals.ticketMedio), icon: <Package className="w-6 h-6 text-orange-600" /> }}
          />

          <ReportTable
            title="Acompanhamento Semanal"
            badge={`${semanalTotals.daysWithSales} dias com vendas`}
            rows={semanalData}
            totals={{ sales: semanalTotals.sales, revenue: semanalTotals.revenue }}
          />
        </>
      )}

      {/* =================== BALANCETE MENSAL =================== */}
      {activeMainTab === "balancete" && (
        <>
          <Card className="border-0 shadow-lg">
            <CardContent className="p-4 md:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedBalanceMonth((d) => subMonths(d, 1))}
                    className="border-violet-200 hover:bg-violet-50"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <div className="text-center min-w-[200px]">
                    <p className="text-sm font-medium text-gray-700">
                      {format(selectedBalanceMonth, "MMMM 'de' yyyy", { locale: ptBR })}
                    </p>
                    <p className="text-xs text-gray-400">
                      {balanceteData.length} dias no mês
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedBalanceMonth((d) => addMonths(d, 1))}
                    className="border-violet-200 hover:bg-violet-50"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedBalanceMonth(startOfMonth(new Date()))}
                    className="text-xs text-violet-600 hover:bg-violet-50"
                  >
                    Este mês
                  </Button>
                </div>
                <Badge className="bg-violet-100 text-violet-700 border-0 text-sm px-4 py-2">
                  {balanceteTotals.sales} vendas no mês
                </Badge>
              </div>
            </CardContent>
          </Card>

          <MetricCards
            primary={{ label: "Total de Vendas", value: String(balanceteTotals.sales), icon: <ShoppingBag className="w-6 h-6 text-violet-600" /> }}
            secondary={{ label: "Dias c/ Vendas", value: String(balanceteTotals.daysWithSales), icon: <TrendingUp className="w-6 h-6 text-emerald-600" /> }}
            tertiary={{ label: "Receita Total", value: money(balanceteTotals.revenue), icon: <DollarSign className="w-6 h-6 text-blue-600" /> }}
            quaternary={{ label: "Ticket Médio", value: money(balanceteTotals.ticketMedio), icon: <Package className="w-6 h-6 text-orange-600" /> }}
          />

          <ReportTable
            title="Acompanhamento Mensal"
            badge={`${balanceteTotals.daysWithSales} dias com vendas`}
            rows={balanceteData}
            totals={{ sales: balanceteTotals.sales, revenue: balanceteTotals.revenue }}
          />
        </>
      )}

      {/* =================== VENDAS =================== */}
      {activeMainTab === "relatorios" && (
        <>
          <MetricCards
            primary={{ label: "Total de Vendas", value: String(totals.vendas), icon: <ShoppingBag className="w-6 h-6 text-violet-600" /> }}
            secondary={{ label: "Receita Total", value: money(totals.receita), icon: <DollarSign className="w-6 h-6 text-emerald-600" /> }}
            tertiary={{ label: "Itens Vendidos", value: String(totals.itens), icon: <Package className="w-6 h-6 text-blue-600" /> }}
            quaternary={{ label: "Ticket Médio", value: money(totals.ticketMedio), icon: <TrendingUp className="w-6 h-6 text-orange-600" /> }}
          />

          <Card className="border-0 shadow-lg">
            <CardContent className="p-4 md:p-6">
              <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                <Tabs
                  value={selectedPeriod}
                  onValueChange={(v) => setSelectedPeriod(v as PeriodKey)}
                  className="w-full lg:w-auto"
                >
                  <TabsList className="grid grid-cols-5 w-full lg:w-auto bg-gray-100/80 p-1 rounded-xl">
                    {(["today", "week", "month", "year", "custom"] as const).map((p) => (
                      <TabsTrigger
                        key={p}
                        value={p}
                        className="text-xs rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm"
                      >
                        <Calendar className="w-3 h-3 mr-1.5" />
                        {{ today: "Hoje", week: "Semana", month: "Mês", year: "Ano", custom: "Personalizado" }[p]}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                </Tabs>

                <div className="flex flex-1 flex-wrap items-center gap-2">
                  {selectedPeriod === "month" && (
                    <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                      <SelectTrigger className="w-full lg:w-40 h-9 border-0 bg-gray-100/80 rounded-lg">
                        <CalendarDays className="w-3.5 h-3.5 mr-2 text-gray-500" />
                        <SelectValue placeholder="Mês" />
                      </SelectTrigger>
                      <SelectContent>
                        {MONTHS.map((m, i) => (
                          <SelectItem
                            key={m}
                            value={`${currentYear}-${String(i + 1).padStart(2, "0")}`}
                          >
                            {m} {currentYear}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}

                  {selectedPeriod === "year" && (
                    <Select value={selectedYear} onValueChange={setSelectedYear}>
                      <SelectTrigger className="w-full lg:w-32 h-9 border-0 bg-gray-100/80 rounded-lg">
                        <CalendarDays className="w-3.5 h-3.5 mr-2 text-gray-500" />
                        <SelectValue placeholder="Ano" />
                      </SelectTrigger>
                      <SelectContent>
                        {years.map((y) => (
                          <SelectItem key={y} value={y}>
                            {y}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}

                  {selectedPeriod === "custom" && (
                    <div className="flex flex-wrap gap-2">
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

                  <div className="relative flex-1 min-w-[150px]">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                      placeholder="Pesquisar produtos..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 border-0 bg-gray-100/80 rounded-lg focus:ring-2 focus:ring-violet-500 h-9"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {filteredProducts.length === 0 ? (
            <EmptyState period={selectedPeriod} selectedMonth={selectedMonth} selectedYear={selectedYear} onReset={() => setSelectedPeriod("today")} />
          ) : (
            <div className="space-y-4">
              {Object.entries(grouped)
                .filter(([, group]) =>
                  !searchTerm
                    ? true
                    : group.some((p) =>
                      p.name_product?.toLowerCase().includes(searchTerm.toLowerCase()),
                    ),
                )
                .map(([date, group]) => {
                  const filteredGroup = searchTerm
                    ? group.filter((p) =>
                      p.name_product?.toLowerCase().includes(searchTerm.toLowerCase()),
                    )
                    : group;
                  if (searchTerm && filteredGroup.length === 0) return null;

                  const groupTotal = group.reduce(
                    (acc, p) => acc + parseMoney(p.price) * parseMoney(p.quantity),
                    0,
                  );
                  const isToday = date === format(new Date(), "yyyy-MM-dd");

                  return (
                    <SalesDayCard
                      key={date}
                      date={date}
                      isToday={isToday}
                      groupLength={group.length}
                      groupTotal={groupTotal}
                      items={filteredGroup}
                    />
                  );
                })}
            </div>
          )}

          {filteredProducts.length > 0 && (
            <Card className="border-0 shadow-lg bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600">
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-white">
                  <div>
                    <p className="text-sm text-white/70">Total de Vendas</p>
                    <p className="text-2xl font-bold">{totals.vendas}</p>
                  </div>
                  <div>
                    <p className="text-sm text-white/70">Receita Total</p>
                    <p className="text-2xl font-bold">{money(totals.receita)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-white/70">Ticket Médio</p>
                    <p className="text-2xl font-bold">{money(totals.ticketMedio)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}

      {/* =================== SAF-T =================== */}
      {activeMainTab === "saft" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <SaftKpi label="Exportações" value={String(saftHistory.length)} gradient="from-violet-600 to-purple-600" icon={<FileText className="w-8 h-8 text-white/50" />} />
            <SaftKpi label="Válidos" value={String(saftHistory.filter((s) => s.status === "valido").length)} gradient="from-emerald-600 to-green-600" icon={<CheckCircle className="w-8 h-8 text-white/50" />} />
            <SaftKpi label="Faturas" value={String(saftTotals.faturas)} gradient="from-blue-600 to-blue-700" icon={<FileText className="w-8 h-8 text-white/50" />} />
            <SaftKpi label="Valor Total" value={money(saftTotals.valor)} gradient="from-orange-600 to-red-600" icon={<DollarSign className="w-8 h-8 text-white/50" />} />
          </div>

          <Card className="border-0 shadow-lg">
            <CardContent className="p-4 md:p-6">
              <div className="flex flex-wrap items-center gap-4">
                <Tabs value={selectedPeriod} onValueChange={(v) => setSelectedPeriod(v as PeriodKey)} className="w-full lg:w-auto">
                  <TabsList className="grid grid-cols-5 w-full lg:w-auto bg-gray-100/80 p-1 rounded-xl">
                    {(["today", "week", "month", "year", "custom"] as const).map((p) => (
                      <TabsTrigger key={p} value={p} className="text-xs rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">
                        <Calendar className="w-3 h-3 mr-1.5" />
                        {{ today: "Hoje", week: "Semana", month: "Mês", year: "Ano", custom: "Personalizado" }[p]}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                </Tabs>

                {selectedPeriod === "month" && (
                  <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                    <SelectTrigger className="w-full lg:w-40 h-9 border-0 bg-gray-100/80 rounded-lg">
                      <SelectValue placeholder="Mês" />
                    </SelectTrigger>
                    <SelectContent>
                      {MONTHS.map((m, i) => (
                        <SelectItem key={m} value={`${currentYear}-${String(i + 1).padStart(2, "0")}`}>
                          {m} {currentYear}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}

                {selectedPeriod === "year" && (
                  <Select value={selectedYear} onValueChange={setSelectedYear}>
                    <SelectTrigger className="w-full lg:w-32 h-9 border-0 bg-gray-100/80 rounded-lg">
                      <SelectValue placeholder="Ano" />
                    </SelectTrigger>
                    <SelectContent>
                      {years.map((y) => (
                        <SelectItem key={y} value={y}>{y}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}

                {selectedPeriod === "custom" && (
                  <div className="flex flex-wrap gap-2">
                    <DatePicker date={customStartDate} setDate={setCustomStartDate} placeholder="Data inicial" />
                    <DatePicker date={customEndDate} setDate={setCustomEndDate} placeholder="Data final" />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-violet-50 to-purple-50 border-b">
              <CardTitle className="flex items-center gap-2 text-lg">
                <FileText className="w-5 h-5 text-violet-600" />
                Histórico de Exportações SAF-T
                <Badge className="ml-2 bg-violet-100 text-violet-700 border-0">
                  {saftHistory.length} arquivos
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader className="bg-gray-50/80">
                    <TableRow>
                      {["Período", "Data Exportação", "Operador", "Nº Faturas", "Total", "Status", "Ações"].map((h, i) => (
                        <TableHead key={h} className={`text-xs font-semibold text-gray-600 ${i > 2 && i < 5 ? "text-right" : ""} ${i === 6 ? "text-right" : ""}`}>
                          {h}
                        </TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {saftHistory.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-12 text-gray-500">
                          <div className="flex flex-col items-center gap-2">
                            <FileX className="w-8 h-8 text-gray-300" />
                            <p className="font-medium">Nenhum arquivo SAF-T exportado ainda</p>
                            <p className="text-sm text-gray-400">Exporte seu primeiro arquivo clicando no botão acima</p>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : (
                      saftHistory.map((saft) => (
                        <TableRow key={saft.id} className="hover:bg-gray-50 transition-colors">
                          <TableCell className="font-medium text-sm">{saft.periodo}</TableCell>
                          <TableCell className="text-sm">{fmtDateTime(saft.dataExportacao)}</TableCell>
                          <TableCell className="text-sm">
                            <div className="flex items-center gap-2">
                              <User className="w-3 h-3 text-gray-400" />
                              {saft.operador}
                            </div>
                          </TableCell>
                          <TableCell className="text-sm text-right font-medium">{saft.numFaturas}</TableCell>
                          <TableCell className="text-sm text-right font-medium">{money(saft.total)}</TableCell>
                          <TableCell>
                            <Badge
                              className={
                                saft.status === "valido"
                                  ? "bg-emerald-100 text-emerald-700 border-0"
                                  : saft.status === "pendente"
                                    ? "bg-amber-100 text-amber-700 border-0"
                                    : "bg-red-100 text-red-700 border-0"
                              }
                            >
                              {saft.status === "valido" ? "✅ Válido" : saft.status === "pendente" ? "⏳ Pendente" : "❌ Erro"}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedSaft(saft);
                                setShowSaftDetails(true);
                              }}
                              className="h-8 border-violet-200 text-violet-600 hover:bg-violet-50"
                            >
                              <Eye className="w-3 h-3 mr-1" /> Detalhes
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          {faturasParaSaft.length > 0 && (
            <Card className="border-0 shadow-lg bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600">
              <CardContent className="p-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <p className="text-sm text-white/70">Pronto para exportação</p>
                    <p className="text-xl font-bold text-white">
                      {saftTotals.faturas} faturas • {money(saftTotals.valor)}
                    </p>
                  </div>
                  <Button
                    onClick={handleExportSAFT}
                    disabled={isExportingSaft}
                    className="bg-white text-violet-700 hover:bg-violet-50 shadow-lg shadow-violet-900/30 h-12 px-6"
                  >
                    {isExportingSaft ? (
                      <LoaderCircle className="w-5 h-5 mr-2 animate-spin" />
                    ) : (
                      <Download className="w-5 h-5 mr-2" />
                    )}
                    Exportar SAF-T Agora
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* SAF-T details dialog */}
      <Dialog open={showSaftDetails} onOpenChange={setShowSaftDetails}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl">
              <FileCheck className="w-5 h-5 text-violet-600" />
              Detalhes SAF-T
            </DialogTitle>
            <DialogDescription>Informações do arquivo fiscal exportado</DialogDescription>
          </DialogHeader>
          {selectedSaft && (
            <div className="space-y-4 py-4">
              <div className="bg-gray-50 rounded-xl p-5 space-y-3">
                {[
                  ["Período", selectedSaft.periodo],
                  ["Data Exportação", fmtDateTime(selectedSaft.dataExportacao)],
                  ["Operador", selectedSaft.operador],
                  ["Nº Faturas", String(selectedSaft.numFaturas)],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between text-sm border-b pb-2">
                    <span className="text-gray-500">{k}</span>
                    <span className="font-medium">{v}</span>
                  </div>
                ))}
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Valor Total</span>
                  <span className="font-bold text-emerald-600 text-lg">{money(selectedSaft.total)}</span>
                </div>
                <div className="flex justify-between text-sm pt-2 border-t">
                  <span className="text-gray-500">Status</span>
                  <Badge className={selectedSaft.status === "valido" ? "bg-emerald-100 text-emerald-700 border-0" : "bg-red-100 text-red-700 border-0"}>
                    {selectedSaft.status === "valido" ? "✅ Válido" : "❌ Erro"}
                  </Badge>
                </div>
              </div>
            </div>
          )}
          <div className="flex justify-end">
            <Button variant="outline" onClick={() => setShowSaftDetails(false)}>Fechar</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*                          Sub-components (UI helpers)                       */
/* -------------------------------------------------------------------------- */

function MetricCards({
  primary,
  secondary,
  tertiary,
  quaternary,
}: {
  primary: { label: string; value: string; icon: React.ReactNode };
  secondary: { label: string; value: string; icon: React.ReactNode };
  tertiary: { label: string; value: string; icon: React.ReactNode };
  quaternary: { label: string; value: string; icon: React.ReactNode };
}) {
  const items = [primary, secondary, tertiary, quaternary];
  const colors = [
    "from-white to-violet-50/50",
    "from-white to-emerald-50/50",
    "from-white to-blue-50/50",
    "from-white to-orange-50/50",
  ];
  const textColors = ["text-violet-700", "text-emerald-700", "text-blue-700", "text-orange-700"];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {items.map((item, i) => (
        <Card key={i} className={`border-0 shadow-lg bg-gradient-to-br ${colors[i]}`}>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase">{item.label}</p>
                <p className={`text-2xl font-bold ${textColors[i]}`}>{item.value}</p>
              </div>
              <div className="p-3 bg-white/70 rounded-xl">{item.icon}</div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function ReportTable({
  title,
  badge,
  rows,
  totals,
}: {
  title: string;
  badge: string;
  rows: RelatorioRow[];
  totals: { sales: number; revenue: number };
}) {
  const todayStr = format(new Date(), "dd/MM/yyyy");
  return (
    <Card className="border-0 shadow-lg overflow-hidden">
      <CardHeader className="bg-gradient-to-r from-violet-50 to-purple-50 border-b">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Calendar className="w-5 h-5 text-violet-600" />
          {title}
          <Badge className="ml-2 bg-violet-100 text-violet-700 border-0">{badge}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-gray-50/80">
              <TableRow>
                <TableHead className="text-xs font-semibold text-gray-600">Dia</TableHead>
                <TableHead className="text-xs font-semibold text-gray-600">Data</TableHead>
                <TableHead className="text-xs font-semibold text-gray-600 text-center">Nº Vendas</TableHead>
                <TableHead className="text-xs font-semibold text-gray-600 text-center">Meta</TableHead>
                <TableHead className="text-xs font-semibold text-gray-600 text-center">Taxa</TableHead>
                <TableHead className="text-xs font-semibold text-gray-600 text-right">Receita</TableHead>
                <TableHead className="text-xs font-semibold text-gray-600 text-right">Meta Receita</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((day) => {
                const isToday = day.date === todayStr;
                const hasSales = day.calls > 0;
                return (
                  <TableRow
                    key={day.isoDate}
                    className={`hover:bg-violet-50/50 transition-colors ${isToday ? "bg-violet-50/30" : ""}`}
                  >
                    <TableCell className="font-medium capitalize flex items-center gap-2">
                      {isToday && <Sparkles className="w-3 h-3 text-violet-500" />}
                      {day.label}
                      {isToday && (
                        <Badge className="bg-violet-500 text-white border-0 text-[10px] px-1.5 py-0">
                          Hoje
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-sm text-gray-500">{day.date}</TableCell>
                    <TableCell className="text-center">
                      <Badge className={hasSales ? "bg-emerald-100 text-emerald-700 border-0" : "bg-gray-100 text-gray-400 border-0"}>
                        {day.calls}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center text-sm text-gray-400">{day.targetCalls}</TableCell>
                    <TableCell className="text-center">
                      <span className={day.salesRate >= 100 ? "text-emerald-600 font-bold" : "text-orange-500"}>
                        {day.salesRate}%
                      </span>
                    </TableCell>
                    <TableCell className="text-right font-medium">{money(day.revenue)}</TableCell>
                    <TableCell className="text-right text-sm text-gray-400">{money(day.targetRevenue)}</TableCell>
                  </TableRow>
                );
              })}
              <TableRow className="bg-gray-50 font-bold border-t-2">
                <TableCell colSpan={2} className="text-right">TOTAL</TableCell>
                <TableCell className="text-center text-violet-700">{totals.sales}</TableCell>
                <TableCell className="text-center text-gray-400">-</TableCell>
                <TableCell className="text-center">-</TableCell>
                <TableCell className="text-right text-violet-700">{money(totals.revenue)}</TableCell>
                <TableCell className="text-right text-gray-400">-</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}

function SalesDayCard({
  date,
  isToday,
  groupLength,
  groupTotal,
  items,
}: {
  date: string;
  isToday: boolean;
  groupLength: number;
  groupTotal: number;
  items: ProductTotal[];
}) {
  return (
    <Card className="border-0 shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
      <CardHeader className="bg-gradient-to-r from-violet-50 to-purple-50 border-b border-violet-100/50 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-1.5 bg-violet-200 rounded-lg">
              <Calendar className="w-4 h-4 text-violet-700" />
            </div>
            <CardTitle className="text-base">
              {isToday ? "📅 Hoje" : fmtDate(parseISO(date))}
            </CardTitle>
            {isToday && (
              <Badge className="bg-violet-500 text-white border-0 text-xs">
                <Sparkles className="w-3 h-3 mr-1" /> Atual
              </Badge>
            )}
          </div>
          <Badge className="bg-violet-100 text-violet-700 border-0 text-xs px-3 py-1.5">
            {groupLength} {groupLength === 1 ? "venda" : "vendas"} • {money(groupTotal)}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-gray-50/80">
              <TableRow>
                {["Operador", "Produto", "Categoria", "Preço", "Qtd", "Expiração", "Vendido em"].map((h, i) => (
                  <TableHead
                    key={h}
                    className={`text-xs font-semibold text-gray-600 ${i === 3 ? "text-right" : ""} ${i === 4 ? "text-center" : ""}`}
                  >
                    {h}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((p) => (
                <TableRow key={p.id_product || p.id} className="hover:bg-violet-50/50 transition-colors">
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="p-1 bg-violet-100 rounded-full">
                        <User className="w-3 h-3 text-violet-600" />
                      </div>
                      <span className="text-sm font-medium">{getOperadorNome(p)}</span>
                    </div>
                  </TableCell>
                  <TableCell><span className="font-medium">{p.name_product}</span></TableCell>
                  <TableCell>
                    <Badge variant="outline" className="bg-gray-50 text-xs">{p.category || "-"}</Badge>
                  </TableCell>
                  <TableCell className="text-right font-medium">{money(parseMoney(p.price))}</TableCell>
                  <TableCell className="text-center">
                    <Badge className="bg-gray-100 text-gray-700 border-0">{p.quantity}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1 text-sm text-gray-500">
                      <Calendar className="w-3 h-3" />
                      {p.date_validate ? fmtDate(p.date_validate) : "-"}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1 text-sm text-gray-500">
                      <Clock className="w-3 h-3" />
                      {p.created_at ? fmtDateTime(p.created_at) : "-"}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}

function SaftKpi({
  label,
  value,
  gradient,
  icon,
}: {
  label: string;
  value: string;
  gradient: string;
  icon: React.ReactNode;
}) {
  return (
    <Card className={`border-0 shadow-lg bg-gradient-to-br ${gradient} text-white`}>
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-white/70">{label}</p>
            <p className="text-2xl font-bold">{value}</p>
          </div>
          {icon}
        </div>
      </CardContent>
    </Card>
  );
}

function EmptyState({
  period,
  selectedMonth,
  selectedYear,
  onReset,
}: {
  period: PeriodKey;
  selectedMonth: string;
  selectedYear: string;
  onReset: () => void;
}) {
  const [_, m] = selectedMonth.split("-").map(Number);
  const msg =
    period === "today"
      ? "Nenhuma venda registrada hoje."
      : period === "week"
        ? "Nenhuma venda registrada nos últimos 7 dias."
        : period === "month"
          ? `Nenhuma venda registrada em ${MONTHS[m - 1]}.`
          : period === "year"
            ? `Nenhuma venda registrada em ${selectedYear}.`
            : "Nenhuma venda registrada no período selecionado.";

  return (
    <Card className="border-0 shadow-lg">
      <CardContent className="p-12">
        <div className="flex flex-col items-center text-center">
          <div className="p-4 bg-gray-100 rounded-full mb-4">
            <BarChart3 className="w-12 h-12 text-gray-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Nenhum relatório disponível</h3>
          <p className="text-sm text-gray-500 max-w-md">{msg}</p>
          <Button variant="outline" onClick={onReset} className="mt-4 border-violet-200 text-violet-600 hover:bg-violet-50">
            <RefreshCw className="w-4 h-4 mr-2" /> Ver hoje
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

/* -------------------------------------------------------------------------- */
/*                              Report generators                             */
/* -------------------------------------------------------------------------- */

function describePeriod(period: PeriodKey, selectedMonth: string, selectedYear: string) {
  switch (period) {
    case "today":
      return `Hoje — ${format(new Date(), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}`;
    case "week":
      return `Últimos 7 dias — até ${format(new Date(), "dd/MM/yyyy")}`;
    case "month": {
      const [y, m] = selectedMonth.split("-").map(Number);
      return `Mês de ${MONTHS[m - 1]} de ${y}`;
    }
    case "year":
      return `Ano ${selectedYear}`;
    case "custom":
      return "Período personalizado";
  }
}

function buildVendasPrintHtml(args: {
  filteredProducts: ProductTotal[];
  grouped: Record<string, ProductTotal[]>;
  totals: { vendas: number; receita: number; itens: number; ticketMedio: number };
  periodLabel: string;
  operator: string;
}) {
  const { filteredProducts, grouped, totals, periodLabel, operator } = args;
  const emittedAt = format(new Date(), "dd/MM/yyyy 'às' HH:mm");
  const refId = format(new Date(), "yyyyMMddHHmm");

  const tableRows = Object.entries(grouped)
    .sort(([a], [b]) => (a < b ? 1 : -1))
    .map(([date, group]) => {
      const groupTotal = group.reduce(
        (acc, p) => acc + parseMoney(p.price) * parseMoney(p.quantity),
        0,
      );
      const header = `
        <tr class="group-header">
          <td colspan="7">
            <span class="group-date">${format(parseISO(date), "dd/MM/yyyy")}</span>
            <span class="group-info">${group.length} ${group.length === 1 ? "venda" : "vendas"} &nbsp;·&nbsp; ${moneyFull(groupTotal)}</span>
          </td>
        </tr>`;
      const rows = group
        .map(
          (p) => `
          <tr>
            <td class="cell-op">${getOperadorNome(p)}</td>
            <td class="cell-prod">${p.name_product || "—"}</td>
            <td class="cell-cat">${p.category || "—"}</td>
            <td class="cell-money">${moneyFull(parseMoney(p.price))}</td>
            <td class="cell-num">${p.quantity}</td>
            <td class="cell-date">${p.date_validate ? fmtDate(p.date_validate) : "—"}</td>
            <td class="cell-date">${p.created_at ? fmtDateTime(p.created_at) : "—"}</td>
          </tr>`,
        )
        .join("");
      return header + rows;
    })
    .join("");

  const productCount: Record<string, { name: string; qty: number; revenue: number }> = {};
  for (const p of filteredProducts) {
    const key = p.name_product || "—";
    if (!productCount[key]) productCount[key] = { name: key, qty: 0, revenue: 0 };
    productCount[key].qty += parseMoney(p.quantity);
    productCount[key].revenue += parseMoney(p.price) * parseMoney(p.quantity);
  }
  const topProducts = Object.values(productCount)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);
  const topRows = topProducts
    .map(
      (p, i) => `
      <tr>
        <td class="cell-rank">${i + 1}</td>
        <td class="cell-prod">${p.name}</td>
        <td class="cell-num">${p.qty}</td>
        <td class="cell-money">${moneyFull(p.revenue)}</td>
      </tr>`,
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="pt"><head><meta charset="UTF-8"><title>Relatório de Vendas ${refId}</title>
<style>${BASE_PRINT_CSS}
  .metrics { grid-template-columns: repeat(4, 1fr); }
</style></head><body>
<div class="doc">
  ${printHeader("Relatório de Vendas", refId, emittedAt)}
  <div class="title">
    <h1>Relatório de Vendas</h1>
    <div class="subtitle">${periodLabel}</div>
    <div class="scope">Moeda: AOA (Kwanza) &nbsp;·&nbsp; Operador: ${operator}</div>
  </div>
  <div class="metrics">
    <div class="metric"><span class="label">Total de Vendas</span><span class="value">${totals.vendas}</span></div>
    <div class="metric"><span class="label">Receita Total</span><span class="value">${moneyFull(totals.receita)}</span></div>
    <div class="metric"><span class="label">Itens Vendidos</span><span class="value">${totals.itens}</span></div>
    <div class="metric"><span class="label">Ticket Médio</span><span class="value">${moneyFull(totals.ticketMedio)}</span></div>
  </div>
  ${topProducts.length > 0 ? `
  <div class="section-label">Top 5 Produtos Mais Vendidos</div>
  <table class="top-table">
    <thead><tr>
      <th class="center" style="width:8%">#</th>
      <th>Produto</th>
      <th class="center" style="width:15%">Quantidade</th>
      <th class="right" style="width:25%">Receita</th>
    </tr></thead>
    <tbody>${topRows}</tbody>
  </table>` : ""}
  <div class="section-label">Detalhe de Vendas</div>
  <table>
    <thead><tr>
      <th style="width:14%">Operador</th>
      <th style="width:26%">Produto</th>
      <th style="width:13%">Categoria</th>
      <th class="right" style="width:14%">Preço</th>
      <th class="center" style="width:8%">Qtd</th>
      <th style="width:12%">Validade</th>
      <th style="width:13%">Vendido em</th>
    </tr></thead>
    <tbody>${tableRows}</tbody>
  </table>
  ${printFooter(emittedAt)}
</div></body></html>`;
}

function buildSemanalPrintHtml(args: {
  semanalData: RelatorioRow[];
  totals: { sales: number; revenue: number; averageDaily: number; ticketMedio: number; daysWithSales: number };
  totalItens: number;
  selectedWeekStart: Date;
}) {
  const { semanalData, totals, totalItens, selectedWeekStart } = args;
  const today = format(new Date(), "dd/MM/yyyy");
  const emittedAt = format(new Date(), "dd/MM/yyyy 'às' HH:mm");
  const refId = format(selectedWeekStart, "yyyyMMdd");
  const weekNumber = format(selectedWeekStart, "w");
  const weekStartStr = format(selectedWeekStart, "dd 'de' MMMM 'de' yyyy", { locale: ptBR });
  const weekEndStr = format(addDays(selectedWeekStart, 6), "dd 'de' MMMM 'de' yyyy", { locale: ptBR });

  const tableRows = semanalData
    .map((day) => {
      const isToday = day.date === today;
      return `
      <tr class="${isToday ? "row-today" : ""}">
        <td class="cell-day">${day.label}</td>
        <td class="cell-date">${day.date}</td>
        <td class="cell-num">${day.calls}</td>
        <td class="cell-num cell-muted">${day.targetCalls}</td>
        <td class="cell-num">${day.salesRate}%</td>
        <td class="cell-money">${moneyFull(day.revenue)}</td>
        <td class="cell-money cell-muted">${moneyFull(day.targetRevenue)}</td>
      </tr>`;
    })
    .join("");

  const perfGrid = semanalData
    .map((day) => {
      const isToday = day.date === today;
      const short = day.label ? day.label.substring(0, 3).toUpperCase() : "—";
      return `
      <div class="perf-item ${isToday ? "perf-today" : ""}">
        <div class="perf-day">${short}</div>
        <div class="perf-count">${day.calls}</div>
        <div class="perf-rev">${money(day.revenue)}</div>
      </div>`;
    })
    .join("");

  const bestDay = semanalData.reduce(
    (best, day) => (day.revenue > best.revenue ? day : best),
    semanalData[0],
  );

  return `<!DOCTYPE html>
<html lang="pt"><head><meta charset="UTF-8"><title>Relatório Semanal ${refId}</title>
<style>${BASE_PRINT_CSS}
  .metrics { grid-template-columns: repeat(5, 1fr); }
</style></head><body>
<div class="doc">
  ${printHeader("Relatório Semanal", refId, emittedAt)}
  <div class="title">
    <h1>Relatório de Vendas — Semana ${weekNumber}</h1>
    <div class="subtitle">${weekStartStr} a ${weekEndStr}</div>
    <div class="scope">Período de análise: 7 dias &nbsp;·&nbsp; Moeda: AOA (Kwanza)</div>
  </div>
  <div class="metrics">
    <div class="metric"><span class="label">Vendas</span><span class="value">${totals.sales}</span></div>
    <div class="metric"><span class="label">Média / Dia</span><span class="value">${totals.averageDaily.toFixed(1)}</span></div>
    <div class="metric"><span class="label">Receita Total</span><span class="value">${money(totals.revenue)}</span></div>
    <div class="metric"><span class="label">Ticket Médio</span><span class="value">${money(totals.ticketMedio)}</span></div>
    <div class="metric"><span class="label">Taxa</span><span class="value">${totals.sales > 0 ? "100%" : "0%"}</span></div>
  </div>
  <div class="section-label">Detalhe Diário</div>
  <table>
    <thead><tr>
      <th>Dia</th><th>Data</th>
      <th class="center">Vendas</th><th class="center">Meta</th><th class="center">Taxa</th>
      <th class="right">Receita</th><th class="right">Meta Receita</th>
    </tr></thead>
    <tbody>${tableRows}</tbody>
    <tfoot><tr>
      <td colspan="2" class="right">TOTAL DO PERÍODO</td>
      <td class="center">${totals.sales}</td>
      <td class="center cell-muted">—</td>
      <td class="center cell-muted">—</td>
      <td class="right">${moneyFull(totals.revenue)}</td>
      <td class="right cell-muted">—</td>
    </tr></tfoot>
  </table>
  <div class="section-label">Desempenho Diário</div>
  <div class="perf-grid">${perfGrid}</div>
  <div class="details-grid">
    <div class="detail-box">
      <div class="title">Resumo do Período</div>
      <div class="detail-row"><span class="label">Dias com vendas</span><span class="value">${totals.daysWithSales} / 7</span></div>
      <div class="detail-row"><span class="label">Melhor dia</span><span class="value">${bestDay?.label ?? "—"}</span></div>
      <div class="detail-row"><span class="label">Total de produtos</span><span class="value">${totalItens}</span></div>
      <div class="detail-row"><span class="label">Vendas totais</span><span class="value">${totals.sales}</span></div>
    </div>
    <div class="detail-box">
      <div class="title">Responsável</div>
      <div class="detail-row"><span class="label">Sistema</span><span class="value">EKO v1.0.0</span></div>
      <div class="detail-row"><span class="label">Emitido por</span><span class="value">${EMPRESA.nome}</span></div>
      <div class="detail-row"><span class="label">Status</span><span class="value">Válido</span></div>
    </div>
  </div>
  ${printFooter(emittedAt)}
</div></body></html>`;
}

function printHeader(docType: string, refId: string, emittedAt: string) {
  return `
    <div class="header">
      <div class="header-left">
        <div class="company-name">${EMPRESA.nome}</div>
        <div class="company-meta">
          <div>${EMPRESA.endereco1}</div>
          <div>${EMPRESA.endereco2}</div>
          <div style="margin-top:1.5mm">
            <span class="label">Telefone:</span> <strong>${EMPRESA.telefone}</strong>
            &nbsp;·&nbsp;
            <span class="label">Email:</span> <strong>${EMPRESA.email}</strong>
            &nbsp;·&nbsp;
            <span class="label">NIF:</span> <strong>${EMPRESA.nif}</strong>
          </div>
        </div>
      </div>
      <div class="header-right">
        <div class="doc-type">${docType}</div>
        <div class="doc-ref">${refId}</div>
        <div class="doc-date">Emitido em ${emittedAt}</div>
      </div>
    </div>`;
}

function printFooter(emittedAt: string) {
  return `
    <div class="footer">
      <div class="footer-left">
        Relatório gerado automaticamente pelo sistema EKO<br>
        Versão 1.0.0 &nbsp;·&nbsp; ${emittedAt}
      </div>
      <div class="footer-right">
        <div class="signature-line"></div>
        <div class="signature-label">Assinatura do Responsável</div>
      </div>
    </div>
    <div class="footer-legal">
      Documento emitido por ${EMPRESA.nome} &nbsp;·&nbsp; NIF: ${EMPRESA.nif} &nbsp;·&nbsp; Página 1 de 1
    </div>`;
}

function openPrintWindow(html: string, successMsg: string) {
  const w = window.open("", "_blank", "width=900,height=1000");
  if (!w) {
    toast.error("Permita pop-ups para imprimir o relatório");
    return;
  }
  w.document.open();
  w.document.write(html);
  w.document.close();
  setTimeout(() => {
    w.focus();
    w.print();
    toast.success(successMsg);
  }, 600);
}

/* -------------------------------------------------------------------------- */
/*                                SAF-T builder                               */
/* -------------------------------------------------------------------------- */

function escapeXml(s: unknown): string {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}


function buildSaftXml(faturas: FaturaLocal[], start: Date, end: Date): string {
  const totalCredit = faturas.reduce((acc, f) => acc + (f.totais?.totalPagar || 0), 0);
  const numEntries = faturas.length;

  const invoicesXml = faturas
    .map((f) => {
      const lines = (f.itens || [])
        .map(
          (it, i) => `
              <Line>
                <LineNumber>${i + 1}</LineNumber>
                <ProductCode>${escapeXml(it.codigo ?? `P${i + 1}`)}</ProductCode>
                <ProductDescription>${escapeXml(it.descricao)}</ProductDescription>
                <Quantity>${it.quantidade}</Quantity>
                <UnitPrice>${it.precoUnitario}</UnitPrice>
                <CreditAmount>${it.total}</CreditAmount>
                <Tax>
                  <TaxType>IVA</TaxType>
                  <TaxCountryRegion>AO</TaxCountryRegion>
                  <TaxCode>NOR</TaxCode>
                  <TaxPercentage>${it.taxaIVA ?? 14}</TaxPercentage>
                </Tax>
              </Line>`,
        )
        .join("");

      return `
        <Invoice No="${escapeXml(f.numero)}" Hash="${escapeXml(f.hashFiscal ?? "")}">
          <InvoiceNo>${escapeXml(f.numero)}</InvoiceNo>
          <DocumentStatus>
            <InvoiceStatus>N</InvoiceStatus>
            <InvoiceStatusDate>${new Date(f.dataEmissao).toISOString()}</InvoiceStatusDate>
          </DocumentStatus>
          <Hash>${escapeXml(f.hashFiscal ?? "")}</Hash>
          <CustomerID>${escapeXml(f.cliente?.codigoCliente ?? f.cliente?.nif ?? "")}</CustomerID>
          <CustomerName>${escapeXml(f.cliente?.nome ?? "")}</CustomerName>
          <InvoiceDate>${new Date(f.dataEmissao).toISOString().slice(0, 10)}</InvoiceDate>
          <InvoiceType>FT</InvoiceType>
          <Lines>${lines}</Lines>
          <DocumentTotals>
            <TaxPayable>${f.totais?.impostos ?? 0}</TaxPayable>
            <NetTotal>${f.totais?.semImpostos ?? 0}</NetTotal>
            <GrossTotal>${f.totais?.totalPagar ?? 0}</GrossTotal>
          </DocumentTotals>
        </Invoice>`;
    })
    .join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<AuditFile xmlns="urn:OECD:StandardAuditFile-Tax:AO_1.01_01">
  <Header>
    <AuditFileVersion>1.01_01</AuditFileVersion>
    <CompanyID>${escapeXml(EMPRESA.nif)}</CompanyID>
    <TaxRegistrationNumber>${escapeXml(EMPRESA.nif)}</TaxRegistrationNumber>
    <CompanyName>${escapeXml(EMPRESA.nome)}</CompanyName>
    <CompanyAddress>
      <AddressDetail>${escapeXml(EMPRESA.endereco1)}</AddressDetail>
      <City>${escapeXml(EMPRESA.endereco2)}</City>
      <Country>AO</Country>
    </CompanyAddress>
    <FiscalYear>${start.getFullYear()}</FiscalYear>
    <StartDate>${format(start, "yyyy-MM-dd")}</StartDate>
    <EndDate>${format(end, "yyyy-MM-dd")}</EndDate>
    <CurrencyCode>AOA</CurrencyCode>
    <DateCreated>${new Date().toISOString().slice(0, 10)}</DateCreated>
    <ProductID>EKO</ProductID>
    <ProductVersion>1.0.0</ProductVersion>
  </Header>
  <MasterFiles>
    <Customer>
      <CustomerID>*</CustomerID>
      <AccountID>Desconhecido</AccountID>
      <CustomerTaxID>999999999</CustomerTaxID>
      <CompanyName>Consumidor Final</CompanyName>
    </Customer>
  </MasterFiles>
  <SourceDocuments>
    <SalesInvoices>
      <NumberOfEntries>${numEntries}</NumberOfEntries>
      <TotalDebit>0.00</TotalDebit>
      <TotalCredit>${totalCredit.toFixed(2)}</TotalCredit>
      ${invoicesXml}
    </SalesInvoices>
  </SourceDocuments>
</AuditFile>`;
}

/* -------------------------------------------------------------------------- */
/*                             Shared print styles                            */
/* -------------------------------------------------------------------------- */

const BASE_PRINT_CSS = `
  @page { size: A4 portrait; margin: 14mm 12mm; }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body {
    font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
    font-size: 9.5pt; line-height: 1.4; color: #1a1a1a; background: #fff;
    -webkit-print-color-adjust: exact; print-color-adjust: exact;
  }
  .doc { width: 100%; max-width: 186mm; margin: 0 auto; }
  .header { display: flex; justify-content: space-between; align-items: flex-start;
    padding-bottom: 5mm; border-bottom: 2px solid #1f2937; margin-bottom: 6mm; }
  .header-left { flex: 1; }
  .company-name { font-size: 13pt; font-weight: 700; color: #111827;
    text-transform: uppercase; letter-spacing: .3px; line-height: 1.2; }
  .company-meta { font-size: 8pt; color: #4b5563; margin-top: 2mm; line-height: 1.6; }
  .company-meta .label { color: #6b7280; }
  .company-meta strong { color: #374151; font-weight: 600; }
  .header-right { text-align: right; padding-left: 6mm;
    border-left: 1px solid #e5e7eb; min-width: 50mm; }
  .header-right .doc-type { font-size: 7pt; font-weight: 700; color: #4b5563;
    text-transform: uppercase; letter-spacing: 1.2px; }
  .header-right .doc-ref { font-size: 15pt; font-weight: 700; color: #111827;
    margin: 1.5mm 0; font-family: "Courier New", monospace; letter-spacing: .5px; }
  .header-right .doc-date { font-size: 7.5pt; color: #6b7280; }
  .title { text-align: center; margin-bottom: 6mm; }
  .title h1 { font-size: 13pt; font-weight: 700; color: #111827;
    text-transform: uppercase; letter-spacing: 1px; }
  .title .subtitle { font-size: 10pt; color: #4b5563; margin-top: 1.5mm; }
  .title .scope { font-size: 8pt; color: #9ca3af; margin-top: 1mm; font-style: italic; }
  .metrics { display: grid; gap: 2mm; margin-bottom: 6mm; }
  .metric { border: 1px solid #e5e7eb; background: #fafafa; padding: 3mm 2mm; text-align: center; }
  .metric .label { font-size: 6.5pt; font-weight: 700; color: #6b7280;
    text-transform: uppercase; letter-spacing: .6px; display: block; }
  .metric .value { font-size: 13pt; font-weight: 700; color: #111827;
    display: block; margin-top: 1.5mm; font-family: "Courier New", monospace; }
  .section-label { font-size: 7pt; font-weight: 700; color: #6b7280;
    text-transform: uppercase; letter-spacing: 1.2px; padding-bottom: 1mm;
    border-bottom: 1px solid #e5e7eb; margin: 5mm 0 3mm; }
  table { width: 100%; border-collapse: collapse; font-size: 8.5pt; margin-bottom: 4mm; }
  thead th { background: #1f2937; color: #fff; font-size: 7pt; font-weight: 700;
    text-transform: uppercase; letter-spacing: .6px; padding: 2.5mm 2mm; text-align: left;
    border-right: 1px solid #374151; }
  thead th:last-child { border-right: none; }
  thead th.center { text-align: center; }
  thead th.right { text-align: right; }
  tbody td { padding: 2mm; border-bottom: 1px solid #e5e7eb; vertical-align: middle; }
  tbody tr:nth-child(even) { background: #fafafa; }
  tbody tr.row-today { background: #f3f4f6; border-left: 3px solid #111827; }
  tbody tr.row-today td { font-weight: 600; }
  tr.group-header td { background: #f3f4f6; padding: 2mm;
    border-top: 1.5px solid #d1d5db; border-bottom: 1px solid #e5e7eb; font-size: 8pt; }
  .group-date { font-weight: 700; color: #111827;
    font-family: "Courier New", monospace; letter-spacing: .3px; }
  .group-info { float: right; color: #6b7280; font-size: 7.5pt; }
  .cell-op { font-size: 8pt; color: #374151; }
  .cell-prod { font-weight: 500; color: #111827; }
  .cell-cat { color: #6b7280; font-size: 8pt; }
  .cell-num { text-align: center; font-family: "Courier New", monospace; font-size: 8.5pt; }
  .cell-money { text-align: right; font-family: "Courier New", monospace;
    font-weight: 600; font-size: 8.5pt; }
  .cell-date { color: #6b7280; font-family: "Courier New", monospace; font-size: 7.5pt; }
  .cell-rank { text-align: center; font-weight: 700; font-family: "Courier New", monospace;
    color: #111827; width: 8%; }
  .cell-day { text-transform: capitalize; font-weight: 500; }
  .cell-muted { color: #9ca3af; }
  table.top-table thead th { background: #374151; }
  tfoot td { background: #f3f4f6; font-weight: 700; padding: 2.5mm 2mm;
    border-top: 2px solid #1f2937; border-bottom: none;
    font-family: "Courier New", monospace; font-size: 9pt; }
  tfoot td.right { text-align: right; }
  tfoot td.center { text-align: center; }
  .perf-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 1.5mm; margin-bottom: 6mm; }
  .perf-item { border: 1px solid #e5e7eb; background: #fafafa; padding: 2mm 1mm; text-align: center; }
  .perf-item.perf-today { background: #f3f4f6; border-color: #111827; border-width: 1.5px; }
  .perf-day { font-size: 6.5pt; font-weight: 700; color: #6b7280; letter-spacing: .6px; }
  .perf-count { font-size: 12pt; font-weight: 700; color: #111827; margin: 1mm 0;
    font-family: "Courier New", monospace; }
  .perf-rev { font-size: 6pt; color: #9ca3af; font-family: "Courier New", monospace; }
  .details-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; margin-bottom: 6mm; }
  .detail-box { border: 1px solid #e5e7eb; background: #fafafa; padding: 3.5mm 4mm; }
  .detail-box .title { font-size: 7pt; font-weight: 700; color: #374151;
    text-transform: uppercase; letter-spacing: 1px; padding-bottom: 1.5mm;
    border-bottom: 1px solid #e5e7eb; margin-bottom: 2.5mm; text-align: left; }
  .detail-row { display: flex; justify-content: space-between; font-size: 8.5pt; padding: 1mm 0; }
  .detail-row .label { color: #6b7280; }
  .detail-row .value { font-weight: 600; color: #111827;
    font-family: "Courier New", monospace; font-size: 8.5pt; }
  .footer { margin-top: 8mm; padding-top: 4mm; border-top: 1px solid #e5e7eb;
    display: flex; justify-content: space-between; align-items: flex-end; }
  .footer-left { font-size: 7pt; color: #9ca3af; line-height: 1.6; }
  .footer-right { text-align: center; }
  .signature-line { width: 55mm; border-bottom: 1px solid #6b7280; margin-bottom: 1.5mm; }
  .signature-label { font-size: 7pt; color: #6b7280; letter-spacing: .3px; }
  .footer-legal { text-align: center; font-size: 6.5pt; color: #9ca3af;
    margin-top: 5mm; padding-top: 2mm; border-top: 1px dashed #e5e7eb; letter-spacing: .3px; }
  @media print { table, tr, td, th { page-break-inside: avoid; } }
`;

export default Relatorios;