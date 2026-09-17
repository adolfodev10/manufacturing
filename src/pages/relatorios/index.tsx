import { useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { format, parseISO, subDays, startOfWeek, eachDayOfInterval, isWithinInterval, addDays, startOfDay, eachMonthOfInterval, addMonths } from "date-fns";
import { ptBR } from "date-fns/locale";
import { toast } from "sonner";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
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
  Phone,
  Mail,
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
  Building2,
  MapPin,
} from "lucide-react";
import { vendaRoutes } from "@/modules/services/api/vendas";
import { useAuthStore } from "@/modules/services/store/auth-store";

interface ProductTotal {
  id?: string;
  id_product?: string;
  name_product: string;
  price: string;
  quantity: string;
  category: string;
  created_at?: string;
  date_validate?: string;
  estado?: string;
  methodPayment?: string;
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

interface RelatorioMensalData {
  week: string;
  date: string;
  calls: number;
  targetCalls: number;
  sales: number;
  targetSales: number;
  salesRate: number;
  revenue: number;
  targetRevenue: number;
}

interface RelatorioSemanalData {
  day: string;
  date: string;
  calls: number;
  targetCalls: number;
  sales: number;
  targetSales: number;
  salesRate: number;
  revenue: number;
  targetRevenue: number;
}

const EMPRESA = {
  nome: "EKO - COMÉRCIO GERAL (SU), LDA",
  endereco1: "Rua Bairro Tala Hady, Nº A",
  endereco2: "Município do Cazenga - LUANDA, ANGOLA",
  telefone: "+244 923 456 789",
  email: "eko.comercial@eko.ao",
  nif: "5003862524",
};

export const Relatorios = () => {
  const user = useAuthStore();
  const [activeMainTab, setActiveMainTab] = useState<"relatorios" | "saft" | "semanal" | "balancete">("semanal");
  const [selectedPeriod, setSelectedPeriod] = useState<"today" | "week" | "month" | "year" | "custom">("today");
  const [customStartDate, setCustomStartDate] = useState<Date | undefined>();
  const [customEndDate, setCustomEndDate] = useState<Date | undefined>();
  const [selectedMonth, setSelectedMonth] = useState<string>(format(new Date(), "yyyy-MM"));
  const [selectedYear, setSelectedYear] = useState<string>(format(new Date(), "yyyy"));
  const [searchTerm, setSearchTerm] = useState("");
  const [isExportingSaft, setIsExportingSaft] = useState(false);
  const [showSaftDetails, setShowSaftDetails] = useState(false);
  const [selectedSaft, setSelectedSaft] = useState<SaftPeriod | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedWeekStart, setSelectedWeekStart] = useState<Date>(
    startOfWeek(new Date(), { weekStartsOn: 1 })
  );
  const pdfContentRef = useRef<HTMLDivElement>(null);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  const { data: products, refetch } = useQuery({
    queryKey: ["produtos"],
    queryFn: async () => {
      const response = await vendaRoutes.getAll();
      return response;
    },
  });

  const filterByPeriod = (items: ProductTotal[]) => {
    if (!items) return [];
    const now = new Date();
    const today = startOfDay(now);

    return items.filter((p) => {
      const saleDate = p.created_at ? parseISO(p.created_at) : null;
      if (!saleDate) return false;

      switch (selectedPeriod) {
        case "today":
          return startOfDay(saleDate) >= today;
        case "week":
          return saleDate >= subDays(now, 7);
        case "month": {
          const [year, month] = selectedMonth.split("-").map(Number);
          const start = new Date(year, month - 1, 1);
          const end = new Date(year, month, 0);
          return saleDate >= start && saleDate <= end;
        }
        case "year": {
          const year = parseInt(selectedYear);
          const start = new Date(year, 0, 1);
          const end = new Date(year, 11, 31);
          return saleDate >= start && saleDate <= end;
        }
        case "custom":
          if (customStartDate && customEndDate) {
            return isWithinInterval(saleDate, {
              start: startOfDay(customStartDate),
              end: startOfDay(customEndDate),
            });
          }
          return true;
        default:
          return true;
      }
    });
  };

  const groupProductsByDate = (items: ProductTotal[]) => {
    return items.reduce((acc: Record<string, ProductTotal[]>, item) => {
      const dateKey = item.created_at
        ? format(parseISO(item.created_at), "yyyy-MM-dd")
        : "data-desconhecida";
      if (!acc[dateKey]) acc[dateKey] = [];
      acc[dateKey].push(item);
      return acc;
    }, {});
  };

  const getFaturasFiltradas = (): FaturaLocal[] => {
    const faturas: FaturaLocal[] = JSON.parse(localStorage.getItem("invoices") || "[]");
    const now = new Date();
    const today = startOfDay(now);

    return faturas.filter((f) => {
      const dataFatura = new Date(f.dataEmissao);

      switch (selectedPeriod) {
        case "today":
          return startOfDay(dataFatura) >= today;
        case "week":
          return dataFatura >= subDays(now, 7);
        case "month": {
          const [year, month] = selectedMonth.split("-").map(Number);
          const start = new Date(year, month - 1, 1);
          const end = new Date(year, month, 0);
          return dataFatura >= start && dataFatura <= end;
        }
        case "year": {
          const year = parseInt(selectedYear);
          const start = new Date(year, 0, 1);
          const end = new Date(year, 11, 31);
          return dataFatura >= start && dataFatura <= end;
        }
        case "custom":
          if (customStartDate && customEndDate) {
            return isWithinInterval(dataFatura, {
              start: startOfDay(customStartDate),
              end: startOfDay(customEndDate),
            });
          }
          return true;
        default:
          return true;
      }
    });
  };

  const getSaftHistory = (): SaftPeriod[] => {
    const saftList: SaftPeriod[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith("saft-")) {
        try {
          const saftData = JSON.parse(localStorage.getItem(key) || "{}");
          saftList.push(saftData);
        } catch { }
      }
    }
    return saftList.sort(
      (a, b) => new Date(b.dataExportacao).getTime() - new Date(a.dataExportacao).getTime()
    );
  };

  const getOperadorNome = (venda: ProductTotal): string => {
    if (venda?.user?.name) return venda.user.name;
    if ((venda as any)?.operador_nome) return (venda as any).operador_nome;
    if ((venda as any)?.operador) return (venda as any).operador;
    if ((venda as any)?.operador_id) {
      const operadorId = (venda as any).operador_id;
      try {
        const userData = localStorage.getItem(`user-${operadorId}`);
        if (userData) {
          const user = JSON.parse(userData);
          return user.name || operadorId;
        }
      } catch { }
      return operadorId;
    }
    return "Sistema";
  };

  const getFormattedDate = (date: string | Date) => {
    const d = typeof date === "string" ? parseISO(date) : date;
    return format(d, "dd/MM/yyyy");
  };

  const getDateTime = (date: string | Date) => {
    const d = typeof date === "string" ? parseISO(date) : date;
    return format(d, "dd/MM/yyyy HH:mm");
  };

  const getMensalData = (): RelatorioMensalData[] => {
    const monthWeeks = eachMonthOfInterval({
      start: selectedMonth,
      end: addMonths(selectedMonth, 11),
    });

    const filtered = products ? filterByPeriod(products) : [];

    return monthWeeks.map((week) => {
      const dayStr = format(week, "yyyy-MM-dd");
      const daySales = filtered.filter((p) => {
        const saleDate = p.created_at ? format(parseISO(p.created_at), "yyyy-MM-dd") : null;
        return saleDate === dayStr;
      });

      const dayRevenue = daySales.reduce((acc, p) => {
        return acc + (parseFloat(p.price) || 0) * (parseFloat(p.quantity) || 0);
      }, 0);

      return {
        week: format(week, "EEEE", { locale: ptBR }),
        date: format(week, "dd/MM/yyyy"),
        calls: daySales.length,
        targetCalls: 0,
        sales: daySales.length,
        targetSales: 0,
        salesRate: daySales.length > 0 ? 100 : 0,
        revenue: dayRevenue,
        targetRevenue: 0,
      };
    });
  }

  const getSemanalData = (): RelatorioSemanalData[] => {
    const weekDays = eachDayOfInterval({
      start: selectedWeekStart,
      end: addDays(selectedWeekStart, 6),
    });

    const filtered = products ? filterByPeriod(products) : [];

    return weekDays.map((day) => {
      const dayStr = format(day, "yyyy-MM-dd");
      const daySales = filtered.filter((p) => {
        const saleDate = p.created_at ? format(parseISO(p.created_at), "yyyy-MM-dd") : null;
        return saleDate === dayStr;
      });

      const dayRevenue = daySales.reduce((acc, p) => {
        return acc + (parseFloat(p.price) || 0) * (parseFloat(p.quantity) || 0);
      }, 0);

      return {
        day: format(day, "EEEE", { locale: ptBR }),
        date: format(day, "dd/MM/yyyy"),
        calls: daySales.length,
        targetCalls: 0,
        sales: daySales.length,
        targetSales: 0,
        salesRate: daySales.length > 0 ? 100 : 0,
        revenue: dayRevenue,
        targetRevenue: 0,
      };
    });
  };

  const filteredProducts = products ? filterByPeriod(products) : [];
  const grouped = filteredProducts ? groupProductsByDate(filteredProducts) : {};
  const faturasParaSaft = getFaturasFiltradas();
  const saftHistory = getSaftHistory();
  const semanalData = getSemanalData();
  const mensalData = getMensalData();

  const totalVendas = filteredProducts?.length || 0;
  const totalReceita = filteredProducts?.reduce((acc, p) => {
    return acc + (parseFloat(p.price) || 0) * (parseFloat(p.quantity) || 0);
  }, 0) || 0;
  const totalItens = filteredProducts?.reduce((acc, p) => {
    return acc + (parseFloat(p.quantity) || 0);
  }, 0) || 0;
  const totalFaturasSaft = faturasParaSaft.length;
  const totalValorSaft = faturasParaSaft.reduce(
    (acc, f) => acc + (f.totais?.totalPagar || 0),
    0
  );

  const totalSales = semanalData.reduce((acc, d) => acc + d.sales, 0);
  const totalRevenue = semanalData.reduce((acc, d) => acc + d.revenue, 0);
  const totalBalance = mensalData.reduce((acc, b) => acc + b.sales, 0)
  const averageDaily = totalSales / 7;

  const handleRefresh = () => {
    setIsLoading(true);
    refetch();
    setTimeout(() => setIsLoading(false), 500);
    toast.success("Dados atualizados");
  };

  const handleExportSAFT = async () => {
    const faturas = getFaturasFiltradas();
    if (!faturas || faturas.length === 0) {
      toast.error("Sem faturas para exportar SAF-T neste período");
      return;
    }

    setIsExportingSaft(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));

      const saftRecord: SaftPeriod = {
        id: `saft-${Date.now()}`,
        periodo: selectedPeriod,
        dataExportacao: new Date().toISOString(),
        numFaturas: faturas.length,
        total: faturas.reduce((acc, f) => acc + (f.totais?.totalPagar || 0), 0),
        status: "valido",
        operador: "Sistema",
      };

      localStorage.setItem(saftRecord.id, JSON.stringify(saftRecord));
      toast.success(`SAF-T exportado com ${faturas.length} faturas!`);
    } catch (error) {
      toast.error("Erro ao exportar SAF-T");
    } finally {
      setIsExportingSaft(false);
    }
  };

  const handlePreviousWeek = () => {
    setSelectedWeekStart(subDays(selectedWeekStart, 7));
  };

  const handleNextWeek = () => {
    setSelectedWeekStart(addDays(selectedWeekStart, 7));
  };

  const handleTodayWeek = () => {
    setSelectedWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }));
  };


  const handlePrintVendas = () => {
    if (filteredProducts.length === 0) {
      toast.error("Sem vendas para imprimir neste período");
      return;
    }

    try {
      const getPeriodoLabel = () => {
        switch (selectedPeriod) {
          case "today":
            return `Hoje — ${format(new Date(), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}`;
          case "week":
            return `Últimos 7 dias — até ${format(new Date(), "dd/MM/yyyy")}`;
          case "month": {
            const [y, m] = selectedMonth.split("-").map(Number);
            return `Mês de ${months[m - 1]} de ${y}`;
          }
          case "year":
            return `Ano ${selectedYear}`;
          case "custom":
            if (customStartDate && customEndDate) {
              return `${format(customStartDate, "dd/MM/yyyy")} a ${format(customEndDate, "dd/MM/yyyy")}`;
            }
            return "Período personalizado";
          default:
            return "Período";
        }
      };

      const periodoLabel = getPeriodoLabel();
      const emittedAt = format(new Date(), "dd/MM/yyyy 'às' HH:mm");
      const refId = format(new Date(), "yyyyMMddHHmm");

      const fmt = (v: number) =>
        v.toLocaleString("pt-PT", {
          style: "currency",
          currency: "AOA",
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        });

      const fmtShort = (v: number) =>
        v.toLocaleString("pt-PT", { maximumFractionDigits: 0 });

      const safeTotalReceita = Number(totalReceita) || 0;
      const safeTotalItens = Number(totalItens) || 0;
      const safeTicketMedio =
        totalVendas > 0 ? safeTotalReceita / totalVendas : 0;

      const tableRows = Object.entries(grouped)
        .sort(([a], [b]) => (a < b ? 1 : -1))
        .map(([date, group]) => {
          const groupTotal = group.reduce(
            (acc, p) =>
              acc + (parseFloat(p.price) || 0) * (parseFloat(p.quantity) || 0),
            0,
          );

          const groupHeader = `
          <tr class="group-header">
            <td colspan="7">
              <span class="group-date">${format(parseISO(date), "dd/MM/yyyy")}</span>
              <span class="group-info">
                ${group.length} ${group.length === 1 ? "venda" : "vendas"}
                &nbsp;·&nbsp;
                ${fmt(groupTotal)}
              </span>
            </td>
          </tr>
        `;

          const groupRows = group
            .map(
              (p) => `
          <tr>
            <td class="cell-op">${getOperadorNome(p)}</td>
            <td class="cell-prod">${p.name_product || "—"}</td>
            <td class="cell-cat">${p.category || "—"}</td>
            <td class="cell-money">${fmt(parseFloat(p.price) || 0)}</td>
            <td class="cell-num">${p.quantity}</td>
            <td class="cell-date">${p.date_validate ? getFormattedDate(p.date_validate) : "—"}</td>
            <td class="cell-date">${p.created_at ? getDateTime(p.created_at) : "—"}</td>
          </tr>
        `,
            )
            .join("");

          return groupHeader + groupRows;
        })
        .join("");

      const productCount: Record<string, { name: string; qty: number; revenue: number }> = {};
      filteredProducts.forEach((p) => {
        const key = p.name_product || "—";
        const price = parseFloat(p.price) || 0;
        const qty = parseFloat(p.quantity) || 0;
        if (!productCount[key]) {
          productCount[key] = { name: key, qty: 0, revenue: 0 };
        }
        productCount[key].qty += qty;
        productCount[key].revenue += price * qty;
      });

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
        <td class="cell-money">${fmt(p.revenue)}</td>
      </tr>
    `,
        )
        .join("");

      const htmlContent = `<!DOCTYPE html>
<html lang="pt">
<head>
<meta charset="UTF-8">
<title>Relatório de Vendas ${refId}</title>
<style>
  @page {
    size: A4 portrait;
    margin: 14mm 12mm 14mm 12mm;
  }

  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  html, body {
    font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
    font-size: 9.5pt;
    line-height: 1.4;
    color: #1a1a1a;
    background: #ffffff;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  .doc {
    width: 100%;
    max-width: 186mm;
    margin: 0 auto;
  }

  .header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    padding-bottom: 5mm;
    border-bottom: 2px solid #1f2937;
    margin-bottom: 6mm;
  }

  .header-left {
    flex: 1;
  }

  .company-name {
    font-size: 13pt;
    font-weight: 700;
    color: #111827;
    text-transform: uppercase;
    letter-spacing: 0.3px;
    line-height: 1.2;
  }

  .company-meta {
    font-size: 8pt;
    color: #4b5563;
    margin-top: 2mm;
    line-height: 1.6;
  }

  .company-meta .label {
    color: #6b7280;
  }

  .company-meta strong {
    color: #374151;
    font-weight: 600;
  }

  .header-right {
    text-align: right;
    padding-left: 6mm;
    border-left: 1px solid #e5e7eb;
    min-width: 50mm;
  }

  .header-right .doc-type {
    font-size: 7pt;
    font-weight: 700;
    color: #4b5563;
    text-transform: uppercase;
    letter-spacing: 1.2px;
  }

  .header-right .doc-ref {
    font-size: 15pt;
    font-weight: 700;
    color: #111827;
    margin: 1.5mm 0;
    font-family: "Courier New", monospace;
    letter-spacing: 0.5px;
  }

  .header-right .doc-date {
    font-size: 7.5pt;
    color: #6b7280;
  }

  .title {
    text-align: center;
    margin-bottom: 6mm;
  }

  .title h1 {
    font-size: 13pt;
    font-weight: 700;
    color: #111827;
    text-transform: uppercase;
    letter-spacing: 1px;
  }

  .title .subtitle {
    font-size: 10pt;
    color: #4b5563;
    margin-top: 1.5mm;
  }

  .title .scope {
    font-size: 8pt;
    color: #9ca3af;
    margin-top: 1mm;
    font-style: italic;
  }

  .metrics {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 2mm;
    margin-bottom: 6mm;
  }

  .metric {
    border: 1px solid #e5e7eb;
    background: #fafafa;
    padding: 3mm 2mm;
    text-align: center;
  }

  .metric .label {
    font-size: 6.5pt;
    font-weight: 700;
    color: #6b7280;
    text-transform: uppercase;
    letter-spacing: 0.6px;
    display: block;
  }

  .metric .value {
    font-size: 13pt;
    font-weight: 700;
    color: #111827;
    display: block;
    margin-top: 1.5mm;
    font-family: "Courier New", monospace;
  }

  .section-label {
    font-size: 7pt;
    font-weight: 700;
    color: #6b7280;
    text-transform: uppercase;
    letter-spacing: 1.2px;
    padding-bottom: 1mm;
    border-bottom: 1px solid #e5e7eb;
    margin-bottom: 3mm;
    margin-top: 5mm;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 8.5pt;
    margin-bottom: 4mm;
  }

  thead th {
    background: #1f2937;
    color: #ffffff;
    font-size: 7pt;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.6px;
    padding: 2.5mm 2mm;
    text-align: left;
    border-right: 1px solid #374151;
  }

  thead th:last-child {
    border-right: none;
  }

  thead th.center {
    text-align: center;
  }

  thead th.right {
    text-align: right;
  }

  tbody td {
    padding: 2mm;
    border-bottom: 1px solid #e5e7eb;
    vertical-align: middle;
  }

  tr.group-header td {
    background: #f3f4f6;
    padding: 2mm;
    border-top: 1.5px solid #d1d5db;
    border-bottom: 1px solid #e5e7eb;
    font-size: 8pt;
  }

  .group-date {
    font-weight: 700;
    color: #111827;
    font-family: "Courier New", monospace;
    letter-spacing: 0.3px;
  }

  .group-info {
    float: right;
    color: #6b7280;
    font-size: 7.5pt;
  }

  .cell-op {
    font-size: 8pt;
    color: #374151;
  }

  .cell-prod {
    font-weight: 500;
    color: #111827;
  }

  .cell-cat {
    color: #6b7280;
    font-size: 8pt;
  }

  .cell-num {
    text-align: center;
    font-family: "Courier New", monospace;
    font-size: 8.5pt;
  }

  .cell-money {
    text-align: right;
    font-family: "Courier New", monospace;
    font-weight: 600;
    font-size: 8.5pt;
  }

  .cell-date {
    color: #6b7280;
    font-family: "Courier New", monospace;
    font-size: 7.5pt;
  }

  .cell-rank {
    text-align: center;
    font-weight: 700;
    font-family: "Courier New", monospace;
    color: #111827;
    width: 8%;
  }

  table.top-table thead th {
    background: #374151;
  }

  table.top-table tbody tr:nth-child(1) .cell-rank {
    color: #b45309;
  }

  table.top-table tbody tr:nth-child(2) .cell-rank {
    color: #6b7280;
  }

  table.top-table tbody tr:nth-child(3) .cell-rank {
    color: #92400e;
  }

  .footer {
    margin-top: 8mm;
    padding-top: 4mm;
    border-top: 1px solid #e5e7eb;
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
  }

  .footer-left {
    font-size: 7pt;
    color: #9ca3af;
    line-height: 1.6;
  }

  .footer-right {
    text-align: center;
  }

  .signature-line {
    width: 55mm;
    border-bottom: 1px solid #6b7280;
    margin-bottom: 1.5mm;
  }

  .signature-label {
    font-size: 7pt;
    color: #6b7280;
    letter-spacing: 0.3px;
  }

  .footer-legal {
    text-align: center;
    font-size: 6.5pt;
    color: #9ca3af;
    margin-top: 5mm;
    padding-top: 2mm;
    border-top: 1px dashed #e5e7eb;
    letter-spacing: 0.3px;
  }

  @media print {
    .no-print { display: none; }
    table, tr, td, th { page-break-inside: avoid; }
    tr.group-header { page-break-after: avoid; }
  }
</style>
</head>
<body>
  <div class="doc">

    <!-- CABEÇALHO -->
    <div class="header">
      <div class="header-left">
        <div class="company-name">${EMPRESA.nome}</div>
        <div class="company-meta">
          <div>${EMPRESA.endereco1}</div>
          <div>${EMPRESA.endereco2}</div>
          <div style="margin-top:1.5mm;">
            <span class="label">Telefone:</span> <strong>${EMPRESA.telefone}</strong>
            &nbsp;&nbsp;·&nbsp;&nbsp;
            <span class="label">Email:</span> <strong>${EMPRESA.email}</strong>
            &nbsp;&nbsp;·&nbsp;&nbsp;
            <span class="label">NIF:</span> <strong>${EMPRESA.nif}</strong>
          </div>
        </div>
      </div>
      <div class="header-right">
        <div class="doc-type">Relatório de Vendas</div>
        <div class="doc-ref">${refId}</div>
        <div class="doc-date">Emitido em ${emittedAt}</div>
      </div>
    </div>

    <!-- TÍTULO -->
    <div class="title">
      <h1>Relatório de Vendas</h1>
      <div class="subtitle">${periodoLabel}</div>
      <div class="scope">Moeda: AOA (Kwanza) &nbsp;·&nbsp; Operador: ${user?.user?.name || "Sistema"}</div>
    </div>

    <!-- MÉTRICAS -->
    <div class="metrics">
      <div class="metric">
        <span class="label">Total de Vendas</span>
        <span class="value">${totalVendas}</span>
      </div>
      <div class="metric">
        <span class="label">Receita Total</span>
        <span class="value">${fmtShort(safeTotalReceita)} Kz</span>
      </div>
      <div class="metric">
        <span class="label">Itens Vendidos</span>
        <span class="value">${safeTotalItens}</span>
      </div>
      <div class="metric">
        <span class="label">Ticket Médio</span>
        <span class="value">${fmtShort(safeTicketMedio)} Kz</span>
      </div>
    </div>

    <!-- TOP PRODUTOS -->
    ${topProducts.length > 0
          ? `
      <div class="section-label">Top 5 Produtos Mais Vendidos</div>
      <table class="top-table">
        <thead>
          <tr>
            <th class="center" style="width:8%;">#</th>
            <th>Produto</th>
            <th class="center" style="width:15%;">Quantidade</th>
            <th class="right" style="width:25%;">Receita</th>
          </tr>
        </thead>
        <tbody>
          ${topRows}
        </tbody>
      </table>
    `
          : ""
        }

    <!-- DETALHE DE VENDAS -->
    <div class="section-label">Detalhe de Vendas</div>
    <table>
      <thead>
        <tr>
          <th style="width:14%;">Operador</th>
          <th style="width:26%;">Produto</th>
          <th style="width:13%;">Categoria</th>
          <th class="right" style="width:14%;">Preço</th>
          <th class="center" style="width:8%;">Qtd</th>
          <th style="width:12%;">Validade</th>
          <th style="width:13%;">Vendido em</th>
        </tr>
      </thead>
      <tbody>
        ${tableRows}
      </tbody>
    </table>

    <!-- RODAPÉ -->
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
    </div>

  </div>
</body>
</html>`;

      const printWindow = window.open("", "_blank", "width=900,height=1000");
      if (!printWindow) {
        toast.error("Permita pop-ups para imprimir o relatório");
        return;
      }

      printWindow.document.open();
      printWindow.document.write(htmlContent);
      printWindow.document.close();

      setTimeout(() => {
        printWindow.focus();
        printWindow.print();
        toast.success("Relatório de vendas enviado para impressão!");
      }, 600);
    } catch (error) {
      console.error("Erro ao imprimir relatório de vendas:", error);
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
      const safeTotalSales = Number(totalSales) || 0;
      const safeTotalRevenue = Number(totalRevenue) || 0;
      const safeAverageDaily = safeTotalSales / 7;
      const safeTicketMedio =
        safeTotalSales > 0 ? safeTotalRevenue / safeTotalSales : 0;

      const fmt = (v: number) =>
        v.toLocaleString("pt-PT", {
          style: "currency",
          currency: "AOA",
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        });

      const fmtShort = (v: number) =>
        v.toLocaleString("pt-PT", { maximumFractionDigits: 0 });

      const today = format(new Date(), "dd/MM/yyyy");
      const weekNumber = format(selectedWeekStart, "w");
      const weekStartStr = format(selectedWeekStart, "dd 'de' MMMM 'de' yyyy", { locale: ptBR });
      const weekEndStr = format(addDays(selectedWeekStart, 6), "dd 'de' MMMM 'de' yyyy", { locale: ptBR });
      const emittedAt = format(new Date(), "dd/MM/yyyy 'às' HH:mm");
      const refId = format(selectedWeekStart, "yyyyMMdd");

      const tableRows = semanalData
        .map((day) => {
          const safeRevenue = Number(day.revenue) || 0;
          const isToday = day.date === today;

          return `
          <tr class="${isToday ? "row-today" : ""}">
            <td class="cell-day">${day.day}</td>
            <td class="cell-date">${day.date}</td>
            <td class="cell-num">${day.calls}</td>
            <td class="cell-num cell-muted">${day.targetCalls}</td>
            <td class="cell-num">${day.salesRate}%</td>
            <td class="cell-money">${fmt(safeRevenue)}</td>
            <td class="cell-money cell-muted">${fmt(day.targetRevenue)}</td>
          </tr>
        `;
        })
        .join("");

      const perfGrid = semanalData
        .map((day) => {
          const safeRevenue = Number(day.revenue) || 0;
          const dayShort = day.day ? day.day.substring(0, 3).toUpperCase() : "—";
          const isToday = day.date === today;

          return `
          <div class="perf-item ${isToday ? "perf-today" : ""}">
            <div class="perf-day">${dayShort}</div>
            <div class="perf-count">${day.calls}</div>
            <div class="perf-rev">${fmtShort(safeRevenue)} Kz</div>
          </div>
        `;
        })
        .join("");

      const bestDay = semanalData.reduce(
        (best, day) => ((day.revenue || 0) > (best.revenue || 0) ? day : best),
        semanalData[0],
      );
      const daysWithSales = semanalData.filter((d) => d.calls > 0).length;

      const htmlContent = `<!DOCTYPE html>
<html lang="pt">
<head>
<meta charset="UTF-8">
<title>Relatório Semanal ${refId}</title>
<style>
  @page {
    size: A4 portrait;
    margin: 14mm 12mm 14mm 12mm;
  }

  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  html, body {
    font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
    font-size: 10pt;
    line-height: 1.4;
    color: #1a1a1a;
    background: #ffffff;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  .doc {
    width: 100%;
    max-width: 186mm;
    margin: 0 auto;
  }


  .header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    padding-bottom: 5mm;
    border-bottom: 2px solid #1f2937;
    margin-bottom: 6mm;
  }

  .header-left {
    flex: 1;
  }

  .company-name {
    font-size: 13pt;
    font-weight: 700;
    color: #111827;
    text-transform: uppercase;
    letter-spacing: 0.3px;
    line-height: 1.2;
  }

  .company-meta {
    font-size: 8pt;
    color: #4b5563;
    margin-top: 2mm;
    line-height: 1.6;
  }

  .company-meta .label {
    color: #6b7280;
  }

  .company-meta strong {
    color: #374151;
    font-weight: 600;
  }

  .header-right {
    text-align: right;
    padding-left: 6mm;
    border-left: 1px solid #e5e7eb;
    min-width: 50mm;
  }

  .header-right .doc-type {
    font-size: 7pt;
    font-weight: 700;
    color: #4b5563;
    text-transform: uppercase;
    letter-spacing: 1.2px;
  }

  .header-right .doc-ref {
    font-size: 15pt;
    font-weight: 700;
    color: #111827;
    margin: 1.5mm 0;
    font-family: "Courier New", monospace;
    letter-spacing: 0.5px;
  }

  .header-right .doc-date {
    font-size: 7.5pt;
    color: #6b7280;
  }

  .title {
    text-align: center;
    margin-bottom: 6mm;
  }

  .title h1 {
    font-size: 13pt;
    font-weight: 700;
    color: #111827;
    text-transform: uppercase;
    letter-spacing: 1px;
  }

  .title .subtitle {
    font-size: 10pt;
    color: #4b5563;
    margin-top: 1.5mm;
  }

  .title .scope {
    font-size: 8pt;
    color: #9ca3af;
    margin-top: 1mm;
    font-style: italic;
  }

  .metrics {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 2mm;
    margin-bottom: 6mm;
  }

  .metric {
    border: 1px solid #e5e7eb;
    background: #fafafa;
    padding: 3mm 2mm;
    text-align: center;
  }

  .metric .label {
    font-size: 6.5pt;
    font-weight: 700;
    color: #6b7280;
    text-transform: uppercase;
    letter-spacing: 0.6px;
    display: block;
  }

  .metric .value {
    font-size: 13pt;
    font-weight: 700;
    color: #111827;
    display: block;
    margin-top: 1.5mm;
    font-family: "Courier New", monospace;
  }

  .section-label {
    font-size: 7pt;
    font-weight: 700;
    color: #6b7280;
    text-transform: uppercase;
    letter-spacing: 1.2px;
    padding-bottom: 1mm;
    border-bottom: 1px solid #e5e7eb;
    margin-bottom: 3mm;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 8.5pt;
    margin-bottom: 6mm;
  }

  thead th {
    background: #1f2937;
    color: #ffffff;
    font-size: 7pt;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.6px;
    padding: 2.5mm 2mm;
    text-align: left;
    border-right: 1px solid #374151;
  }

  thead th:last-child {
    border-right: none;
  }

  thead th.center {
    text-align: center;
  }

  thead th.right {
    text-align: right;
  }

  tbody td {
    padding: 2mm;
    border-bottom: 1px solid #e5e7eb;
    vertical-align: middle;
  }

  tbody tr:nth-child(even) {
    background: #fafafa;
  }

  tbody tr.row-today {
    background: #f3f4f6;
    border-left: 3px solid #111827;
  }

  tbody tr.row-today td {
    font-weight: 600;
  }

  .cell-day {
    text-transform: capitalize;
    font-weight: 500;
  }

  .cell-date {
    color: #6b7280;
    font-family: "Courier New", monospace;
    font-size: 8pt;
  }

  .cell-num {
    text-align: center;
    font-family: "Courier New", monospace;
  }

  .cell-money {
    text-align: right;
    font-family: "Courier New", monospace;
    font-weight: 600;
  }

  .cell-muted {
    color: #9ca3af;
  }

  tfoot td {
    background: #f3f4f6;
    font-weight: 700;
    padding: 2.5mm 2mm;
    border-top: 2px solid #1f2937;
    border-bottom: none;
    font-family: "Courier New", monospace;
    font-size: 9pt;
  }

  tfoot td.right {
    text-align: right;
  }

  tfoot td.center {
    text-align: center;
  }

  .perf-grid {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 1.5mm;
    margin-bottom: 6mm;
  }

  .perf-item {
    border: 1px solid #e5e7eb;
    background: #fafafa;
    padding: 2mm 1mm;
    text-align: center;
  }

  .perf-item.perf-today {
    background: #f3f4f6;
    border-color: #111827;
    border-width: 1.5px;
  }

  .perf-day {
    font-size: 6.5pt;
    font-weight: 700;
    color: #6b7280;
    letter-spacing: 0.6px;
  }

  .perf-count {
    font-size: 12pt;
    font-weight: 700;
    color: #111827;
    margin: 1mm 0;
    font-family: "Courier New", monospace;
  }

  .perf-rev {
    font-size: 6pt;
    color: #9ca3af;
    font-family: "Courier New", monospace;
  }

  .details-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 4mm;
    margin-bottom: 6mm;
  }

  .detail-box {
    border: 1px solid #e5e7eb;
    background: #fafafa;
    padding: 3.5mm 4mm;
  }

  .detail-box .title {
    font-size: 7pt;
    font-weight: 700;
    color: #374151;
    text-transform: uppercase;
    letter-spacing: 1px;
    padding-bottom: 1.5mm;
    border-bottom: 1px solid #e5e7eb;
    margin-bottom: 2.5mm;
  }

  .detail-row {
    display: flex;
    justify-content: space-between;
    font-size: 8.5pt;
    padding: 1mm 0;
  }

  .detail-row .label {
    color: #6b7280;
  }

  .detail-row .value {
    font-weight: 600;
    color: #111827;
    font-family: "Courier New", monospace;
    font-size: 8.5pt;
  }

  .footer {
    margin-top: 8mm;
    padding-top: 4mm;
    border-top: 1px solid #e5e7eb;
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
  }

  .footer-left {
    font-size: 7pt;
    color: #9ca3af;
    line-height: 1.6;
  }

  .footer-right {
    text-align: center;
  }

  .signature-line {
    width: 55mm;
    border-bottom: 1px solid #6b7280;
    margin-bottom: 1.5mm;
  }

  .signature-label {
    font-size: 7pt;
    color: #6b7280;
    letter-spacing: 0.3px;
  }

  .footer-legal {
    text-align: center;
    font-size: 6.5pt;
    color: #9ca3af;
    margin-top: 5mm;
    padding-top: 2mm;
    border-top: 1px dashed #e5e7eb;
    letter-spacing: 0.3px;
  }

  @media print {
    .no-print { display: none; }
    table, tr, td, th { page-break-inside: avoid; }
  }
</style>
</head>
<body>
  <div class="doc">

    <!-- CABEÇALHO -->
    <div class="header">
      <div class="header-left">
        <div class="company-name">${EMPRESA.nome}</div>
        <div class="company-meta">
          <div>${EMPRESA.endereco1}</div>
          <div>${EMPRESA.endereco2}</div>
          <div style="margin-top:1.5mm;">
            <span class="label">Telefone:</span> <strong>${EMPRESA.telefone}</strong>
            &nbsp;&nbsp;·&nbsp;&nbsp;
            <span class="label">Email:</span> <strong>${EMPRESA.email}</strong>
            &nbsp;&nbsp;·&nbsp;&nbsp;
            <span class="label">NIF:</span> <strong>${EMPRESA.nif}</strong>
          </div>
        </div>
      </div>
      <div class="header-right">
        <div class="doc-type">Relatório Semanal</div>
        <div class="doc-ref">${refId}</div>
        <div class="doc-date">Emitido em ${emittedAt}</div>
      </div>
    </div>

    <!-- TÍTULO -->
    <div class="title">
      <h1>Relatório de Vendas — Semana ${weekNumber}</h1>
      <div class="subtitle">${weekStartStr} a ${weekEndStr}</div>
      <div class="scope">Período de análise: 7 dias &nbsp;·&nbsp; Moeda: AOA (Kwanza)</div>
    </div>

    <!-- MÉTRICAS -->
    <div class="metrics">
      <div class="metric">
        <span class="label">Vendas</span>
        <span class="value">${safeTotalSales}</span>
      </div>
      <div class="metric">
        <span class="label">Média / Dia</span>
        <span class="value">${safeAverageDaily.toFixed(1)}</span>
      </div>
      <div class="metric">
        <span class="label">Receita Total</span>
        <span class="value">${fmtShort(safeTotalRevenue)} Kz</span>
      </div>
      <div class="metric">
        <span class="label">Ticket Médio</span>
        <span class="value">${fmtShort(safeTicketMedio)} Kz</span>
      </div>
      <div class="metric">
        <span class="label">Taxa</span>
        <span class="value">${safeTotalSales > 0 ? "100%" : "0%"}</span>
      </div>
    </div>

    <!-- TABELA -->
    <div class="section-label">Detalhe Diário</div>
    <table>
      <thead>
        <tr>
          <th>Dia</th>
          <th>Data</th>
          <th class="center">Vendas</th>
          <th class="center">Meta</th>
          <th class="center">Taxa</th>
          <th class="right">Receita</th>
          <th class="right">Meta Receita</th>
        </tr>
      </thead>
      <tbody>
        ${tableRows}
      </tbody>
      <tfoot>
        <tr>
          <td colspan="2" class="right">TOTAL DO PERÍODO</td>
          <td class="center">${safeTotalSales}</td>
          <td class="center cell-muted">—</td>
          <td class="center cell-muted">—</td>
          <td class="right">${fmt(safeTotalRevenue)}</td>
          <td class="right cell-muted">—</td>
        </tr>
      </tfoot>
    </table>

    <!-- PERFORMANCE DIÁRIA -->
    <div class="section-label">Desempenho Diário</div>
    <div class="perf-grid">
      ${perfGrid}
    </div>

    <!-- DETALHES -->
    <div class="details-grid">
      <div class="detail-box">
        <div class="title">Resumo do Período</div>
        <div class="detail-row">
          <span class="label">Dias com vendas</span>
          <span class="value">${daysWithSales} / 7</span>
        </div>
        <div class="detail-row">
          <span class="label">Melhor dia</span>
          <span class="value">${bestDay?.day ?? "—"}</span>
        </div>
        <div class="detail-row">
          <span class="label">Total de produtos</span>
          <span class="value">${totalItens}</span>
        </div>
        <div class="detail-row">
          <span class="label">Vendas totais</span>
          <span class="value">${safeTotalSales}</span>
        </div>
      </div>
      <div class="detail-box">
        <div class="title">Responsável</div>
        <div class="detail-row">
          <span class="label">Gerente</span>
          <span class="value">Adolfo Monteiro</span>
        </div>
        <div class="detail-row">
          <span class="label">Sistema</span>
          <span class="value">EKO v1.0.0</span>
        </div>
        <div class="detail-row">
          <span class="label">Emitido por</span>
          <span class="value">${EMPRESA.nome}</span>
        </div>
        <div class="detail-row">
          <span class="label">Status</span>
          <span class="value">Válido</span>
        </div>
      </div>
    </div>

    <!-- RODAPÉ -->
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
    </div>

  </div>
</body>
</html>`;

      const printWindow = window.open("", "_blank", "width=900,height=1000");
      if (!printWindow) {
        toast.error("Permita pop-ups para imprimir o relatório");
        setIsGeneratingPDF(false);
        return;
      }

      printWindow.document.open();
      printWindow.document.write(htmlContent);
      printWindow.document.close();

      setTimeout(() => {
        printWindow.focus();
        printWindow.print();
        toast.success("Relatório enviado para impressão!");
        setIsGeneratingPDF(false);
      }, 600);
    } catch (error) {
      console.error("Erro ao gerar PDF:", error);
      toast.error("Erro ao gerar relatório");
      setIsGeneratingPDF(false);
    }
  };

  const PDFContent = () => {
    const safeTotalSales = Number(totalSales) || 0;
    const safeTotalRevenue = Number(totalRevenue) || 0;
    const safeAverageDaily = safeTotalSales / 7;

    return (
      <div ref={pdfContentRef} className="bg-white p-8 max-w-full mx-auto font-sans" style={{
      }}>

        <div className="flex justify-between items-start border-b-4 border-violet-600 pb-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-violet-700 uppercase tracking-wider">{EMPRESA.nome}</h1>
            <div className="flex items-center gap-2 mt-1 text-sm text-gray-600">
              <MapPin className="w-4 h-4 text-violet-500" />
              <span>{EMPRESA.endereco1}, {EMPRESA.endereco2}</span>
            </div>
            <div className="flex items-center gap-4 mt-1 text-sm text-gray-600">
              <span className="flex items-center gap-1"><Phone className="w-3 h-3 text-violet-500" /> {EMPRESA.telefone}</span>
              <span className="flex items-center gap-1"><Mail className="w-3 h-3 text-violet-500" /> {EMPRESA.email}</span>
              <span className="flex items-center gap-1"><Building2 className="w-3 h-3 text-violet-500" /> NIF: {EMPRESA.nif}</span>
            </div>
          </div>
          <div className="text-right">
            <div className="bg-violet-100 px-4 py-2 rounded-lg">
              <p className="text-xs text-violet-600 font-medium">RELATÓRIO SEMANAL</p>
              <p className="text-lg font-bold text-violet-700">#{format(selectedWeekStart, "yyyyMMdd")}</p>
            </div>
          </div>
        </div>

        <div className="bg-violet-50 rounded-lg p-4 mb-6 text-center border border-violet-200">
          <h2 className="text-xl font-bold text-gray-800">RELATÓRIO DE VENDAS - SEMANA {format(selectedWeekStart, "w", { locale: ptBR })}</h2>
          <p className="text-gray-600">
            {format(selectedWeekStart, "dd 'de' MMMM 'de' yyyy", { locale: ptBR })} a {format(addDays(selectedWeekStart, 6), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
          </p>
          <p className="text-xs text-gray-400 mt-1">
            Emitido em: {format(new Date(), "dd/MM/yyyy")} às {format(new Date(), "HH:mm")}
          </p>
        </div>

        <div className="grid grid-cols-5 gap-2 mb-6">
          <div className="bg-violet-50 rounded-lg p-3 text-center border border-violet-100">
            <p className="text-xs text-violet-600 font-medium uppercase">Vendas</p>
            <p className="text-2xl font-bold text-violet-700">{safeTotalSales}</p>
          </div>
          <div className="bg-emerald-50 rounded-lg p-3 text-center border border-emerald-100">
            <p className="text-xs text-emerald-600 font-medium uppercase">Média Dia</p>
            <p className="text-2xl font-bold text-emerald-700">{safeAverageDaily.toFixed(1)}</p>
          </div>
          <div className="bg-blue-50 rounded-lg p-3 text-center border border-blue-100">
            <p className="text-xs text-blue-600 font-medium uppercase">Receita</p>
            <p className="text-2xl font-bold text-blue-700">
              {safeTotalRevenue.toLocaleString("pt-PT", { style: "currency", currency: "AOA", maximumFractionDigits: 0 })}
            </p>
          </div>
          <div className="bg-orange-50 rounded-lg p-3 text-center border border-orange-100">
            <p className="text-xs text-orange-600 font-medium uppercase">Ticket Médio</p>
            <p className="text-2xl font-bold text-orange-700">
              {(safeTotalSales > 0 ? safeTotalRevenue / safeTotalSales : 0).toLocaleString("pt-PT", { style: "currency", currency: "AOA", maximumFractionDigits: 0 })}
            </p>
          </div>
          <div className="bg-rose-50 rounded-lg p-3 text-center border border-rose-100">
            <p className="text-xs text-rose-600 font-medium uppercase">Taxa</p>
            <p className="text-2xl font-bold text-rose-700">{safeTotalSales > 0 ? "100%" : "0%"}</p>
          </div>
        </div>

        <div className="overflow-hidden rounded-lg border border-gray-200 mb-6">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-violet-600 text-white">
                <th className="px-4 py-3 text-left font-semibold">Dia</th>
                <th className="px-4 py-3 text-left font-semibold">Data</th>
                <th className="px-4 py-3 text-center font-semibold">Vendas</th>
                <th className="px-4 py-3 text-center font-semibold">Meta</th>
                <th className="px-4 py-3 text-center font-semibold">Taxa</th>
                <th className="px-4 py-3 text-right font-semibold">Receita</th>
                <th className="px-4 py-3 text-right font-semibold">Meta Receita</th>
              </tr>
            </thead>
            <tbody>
              {semanalData.map((day, index) => {
                const isEven = index % 2 === 0;
                const isToday = day.date === format(new Date(), "dd/MM/yyyy");
                const safeRevenue = Number(day.revenue) || 0;

                return (
                  <tr
                    key={day.date}
                    className={`${isEven ? "bg-gray-50" : "bg-white"} ${isToday ? "bg-violet-50 border-l-4 border-violet-500" : ""}`}
                  >
                    <td className="px-4 py-3 font-medium capitalize">
                      {day.day}
                      {isToday && <span className="ml-2 text-[10px] bg-violet-500 text-white px-2 py-0.5 rounded-full">Hoje</span>}
                    </td>
                    <td className="px-4 py-3 text-gray-600">{day.date}</td>
                    <td className="px-4 py-3 text-center font-medium">
                      <span className={`${day.calls > 0 ? "text-emerald-600" : "text-gray-400"}`}>
                        {day.calls}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center text-gray-400">{day.targetCalls}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`${day.salesRate >= 100 ? "text-emerald-600 font-bold" : "text-orange-500"}`}>
                        {day.salesRate}%
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-medium">
                      {safeRevenue.toLocaleString("pt-PT", { style: "currency", currency: "AOA", maximumFractionDigits: 0 })}
                    </td>
                    <td className="px-4 py-3 text-right text-gray-400">
                      {day.targetRevenue.toLocaleString("pt-PT", { style: "currency", currency: "AOA", maximumFractionDigits: 0 })}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="bg-gray-100 font-bold border-t-2 border-violet-300">
                <td colSpan={2} className="px-4 py-3 text-right text-violet-700 uppercase">Total</td>
                <td className="px-4 py-3 text-center text-violet-700">{safeTotalSales}</td>
                <td className="px-4 py-3 text-center text-gray-400">-</td>
                <td className="px-4 py-3 text-center text-gray-400">-</td>
                <td className="px-4 py-3 text-right text-violet-700">
                  {safeTotalRevenue.toLocaleString("pt-PT", { style: "currency", currency: "AOA", maximumFractionDigits: 0 })}
                </td>
                <td className="px-4 py-3 text-right text-gray-400">-</td>
              </tr>
            </tfoot>
          </table>
        </div>

        <div className="mb-6">
          <p className="text-xs font-semibold text-gray-500 uppercase mb-2">📊 Desempenho Diário</p>
          <div className="grid grid-cols-7 gap-1">
            {semanalData.map((day) => {
              const safeRevenue = Number(day.revenue) || 0;
              const dayShort = day.day ? day.day.substring(0, 3) : '---';
              const isToday = day.date === format(new Date(), "dd/MM/yyyy");

              return (
                <div key={day.date} className={`text-center p-2 rounded-lg ${isToday ? "bg-violet-100 border border-violet-300" : "bg-gray-50"}`}>
                  <p className="text-xs font-medium text-gray-600">{dayShort}</p>
                  <p className="text-sm font-bold text-violet-700">{day.calls}</p>
                  <p className="text-[10px] text-gray-400">
                    {safeRevenue.toLocaleString("pt-PT", { style: "currency", currency: "AOA", maximumFractionDigits: 0 })}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
            <p className="text-xs font-semibold text-gray-500 uppercase">📌 Resumo do Período</p>
            <div className="mt-2 space-y-1 text-sm">
              <p><span className="text-gray-500">Dias com vendas:</span> <span className="font-medium">{semanalData.filter(d => d.calls > 0).length} / 7</span></p>
              <p><span className="text-gray-500">Melhor dia:</span> <span className="font-medium text-emerald-600">
                {semanalData.reduce((best, day) => (day.revenue || 0) > (best.revenue || 0) ? day : best, semanalData[0]).day}
              </span></p>
              <p><span className="text-gray-500">Total de produtos:</span> <span className="font-medium">{totalItens}</span></p>
            </div>
          </div>
          <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
            <p className="text-xs font-semibold text-gray-500 uppercase">👤 Responsável</p>
            <div className="mt-2 space-y-1 text-sm">
              <p><span className="text-gray-500">Gerente:</span> <span className="font-medium">Adolfo Monteiro</span></p>
              <p><span className="text-gray-500">Sistema:</span> <span className="font-medium">EKO v1.0.0</span></p>
              <p><span className="text-gray-500">Status:</span> <span className="font-medium text-emerald-600">✓ Válido</span></p>
            </div>
          </div>
        </div>

        <div className="border-t-2 border-gray-300 pt-4">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs text-gray-400">
                Relatório gerado automaticamente pelo sistema EKO<br />
                Versão 1.0.0 • Data: {format(new Date(), "dd/MM/yyyy HH:mm")}
              </p>
            </div>
            <div className="text-center">
              <div className="w-48 border-b-2 border-gray-400 mb-1"></div>
              <p className="text-xs text-gray-500">Assinatura do Responsável</p>
            </div>
          </div>
          <p className="text-center text-[10px] text-gray-300 mt-4">
            Documento emitido por {EMPRESA.nome} - NIF: {EMPRESA.nif}
          </p>
        </div>
      </div>
    );
  };

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => (currentYear - i).toString());
  const months = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <LoaderCircle className="h-8 w-8 animate-spin text-violet-600" />
        <span className="ml-3 text-gray-600">Carregando relatórios...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 p-4 md:p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent flex items-center gap-2">
            <BarChart3 className="w-7 h-7 text-violet-600" />
            Relatórios e Análises
          </h1>
          <p className="text-sm text-gray-500 mt-1 flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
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
            <RefreshCw className="w-4 h-4 mr-2" />
            Atualizar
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
              <Printer className="w-4 h-4 mr-2" />
              Imprimir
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

      <Tabs
        value={activeMainTab}
        onValueChange={(v) => setActiveMainTab(v as "relatorios" | "saft" | "semanal")}
        className="w-full"
      >
        <TabsList className="grid grid-cols-3 w-full max-w-2xl bg-white border shadow-sm rounded-xl p-1">
          <TabsTrigger value="semanal" className="rounded-lg data-[state=active]:bg-violet-600 data-[state=active]:text-white">
            <Calendar className="w-4 h-4 mr-2" />
            Relatório Semanal
          </TabsTrigger>
          <TabsTrigger value="balancete" className="rounded-lg data-[state=active]:bg-violet-600 data-[state=active]:text-white">
            <FileText className="w-4 h-4 mr-2" />
            Balancete Mensal
          </TabsTrigger>
          <TabsTrigger value="relatorios" className="rounded-lg data-[state=active]:bg-violet-600 data-[state=active]:text-white">
            <BarChart3 className="w-4 h-4 mr-2" />
            Vendas
          </TabsTrigger>
          <TabsTrigger value="saft" className="rounded-lg data-[state=active]:bg-violet-600 data-[state=active]:text-white">
            <FileText className="w-4 h-4 mr-2" />
            SAF-T Fiscal
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="hidden">
        <PDFContent />
      </div>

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
                      {format(selectedWeekStart, "dd/MM/yyyy")} - {format(addDays(selectedWeekStart, 6), "dd/MM/yyyy")}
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
                  {totalSales} vendas no período
                </Badge>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-violet-50/50">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase">Total de Vendas</p>
                    <p className="text-2xl font-bold text-violet-700">{totalSales}</p>
                  </div>
                  <div className="p-3 bg-violet-100 rounded-xl">
                    <ShoppingBag className="w-6 h-6 text-violet-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-emerald-50/50">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase">Média Diária</p>
                    <p className="text-2xl font-bold text-emerald-700">{averageDaily.toFixed(1)}</p>
                  </div>
                  <div className="p-3 bg-emerald-100 rounded-xl">
                    <TrendingUp className="w-6 h-6 text-emerald-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-blue-50/50">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase">Receita Total</p>
                    <p className="text-2xl font-bold text-blue-700">
                      {totalRevenue.toLocaleString("pt-PT", { style: "currency", currency: "AOA", maximumFractionDigits: 0 })}
                    </p>
                  </div>
                  <div className="p-3 bg-blue-100 rounded-xl">
                    <DollarSign className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-orange-50/50">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase">Ticket Médio</p>
                    <p className="text-2xl font-bold text-orange-700">
                      {(totalSales > 0 ? totalRevenue / totalSales : 0).toLocaleString("pt-PT", { style: "currency", currency: "AOA", maximumFractionDigits: 0 })}
                    </p>
                  </div>
                  <div className="p-3 bg-orange-100 rounded-xl">
                    <Package className="w-6 h-6 text-orange-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="border-0 shadow-lg overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-violet-50 to-purple-50 border-b">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Calendar className="w-5 h-5 text-violet-600" />
                Acompanhamento Semanal
                <Badge className="ml-2 bg-violet-100 text-violet-700 border-0">
                  {semanalData.filter(d => d.calls > 0).length} dias com vendas
                </Badge>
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
                    {semanalData.map((day) => {
                      const isToday = day.date === format(new Date(), "dd/MM/yyyy");
                      const hasSales = day.calls > 0;
                      const safeRevenue = Number(day.revenue) || 0;

                      return (
                        <TableRow
                          key={day.date}
                          className={`hover:bg-violet-50/50 transition-colors ${isToday ? "bg-violet-50/30" : ""}`}
                        >
                          <TableCell className="font-medium capitalize flex items-center gap-2">
                            {isToday && <Sparkles className="w-3 h-3 text-violet-500" />}
                            {day.day}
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
                          <TableCell className="text-right font-medium">
                            {safeRevenue.toLocaleString("pt-PT", { style: "currency", currency: "AOA", maximumFractionDigits: 0 })}
                          </TableCell>
                          <TableCell className="text-right text-sm text-gray-400">
                            {day.targetRevenue.toLocaleString("pt-PT", { style: "currency", currency: "AOA", maximumFractionDigits: 0 })}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                    <TableRow className="bg-gray-50 font-bold border-t-2">
                      <TableCell colSpan={2} className="text-right">TOTAL</TableCell>
                      <TableCell className="text-center text-violet-700">{totalSales}</TableCell>
                      <TableCell className="text-center text-gray-400">-</TableCell>
                      <TableCell className="text-center">-</TableCell>
                      <TableCell className="text-right text-violet-700">
                        {totalRevenue.toLocaleString("pt-PT", { style: "currency", currency: "AOA", maximumFractionDigits: 0 })}
                      </TableCell>
                      <TableCell className="text-right text-gray-400">-</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </>
      )}


      {activeMainTab === "balancete" && (
        <>
          <Card className="border-0 shadow-lg">
            <CardContent className="p-4 md:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione um mês" />
                    </SelectTrigger>
                    <SelectContent>
                      {months.map((m: any, index) => (
                        <>
                          <SelectItem key={index} value={m}>
                            {m}
                          </SelectItem>
                        </>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Badge className="bg-violet-100 text-violet-700 border-0 text-sm px-4 py-2">
                  {totalBalance} balancetes neste mês
                </Badge>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-violet-50/50">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase">Total de Balancetes</p>
                    <p className="text-2xl font-bold text-violet-700">{totalSales}</p>
                  </div>
                  <div className="p-3 bg-violet-100 rounded-xl">
                    <ShoppingBag className="w-6 h-6 text-violet-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-emerald-50/50">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase">Média Diária</p>
                    <p className="text-2xl font-bold text-emerald-700">{averageDaily.toFixed(1)}</p>
                  </div>
                  <div className="p-3 bg-emerald-100 rounded-xl">
                    <TrendingUp className="w-6 h-6 text-emerald-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-blue-50/50">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase">Receita Total</p>
                    <p className="text-2xl font-bold text-blue-700">
                      {totalRevenue.toLocaleString("pt-PT", { style: "currency", currency: "AOA", maximumFractionDigits: 0 })}
                    </p>
                  </div>
                  <div className="p-3 bg-blue-100 rounded-xl">
                    <DollarSign className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-orange-50/50">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase">Ticket Médio</p>
                    <p className="text-2xl font-bold text-orange-700">
                      {(totalSales > 0 ? totalRevenue / totalSales : 0).toLocaleString("pt-PT", { style: "currency", currency: "AOA", maximumFractionDigits: 0 })}
                    </p>
                  </div>
                  <div className="p-3 bg-orange-100 rounded-xl">
                    <Package className="w-6 h-6 text-orange-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="border-0 shadow-lg overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-violet-50 to-purple-50 border-b">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Calendar className="w-5 h-5 text-violet-600" />
                Acompanhamento Mensal
                <Badge className="ml-2 bg-violet-100 text-violet-700 border-0">
                  {semanalData.filter(d => d.calls > 0).length} dias com vendas
                </Badge>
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
                    {semanalData.map((day) => {
                      const isToday = day.date === format(new Date(), "dd/MM/yyyy");
                      const hasSales = day.calls > 0;
                      const safeRevenue = Number(day.revenue) || 0;

                      return (
                        <TableRow
                          key={day.date}
                          className={`hover:bg-violet-50/50 transition-colors ${isToday ? "bg-violet-50/30" : ""}`}
                        >
                          <TableCell className="font-medium capitalize flex items-center gap-2">
                            {isToday && <Sparkles className="w-3 h-3 text-violet-500" />}
                            {day.day}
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
                          <TableCell className="text-right font-medium">
                            {safeRevenue.toLocaleString("pt-PT", { style: "currency", currency: "AOA", maximumFractionDigits: 0 })}
                          </TableCell>
                          <TableCell className="text-right text-sm text-gray-400">
                            {day.targetRevenue.toLocaleString("pt-PT", { style: "currency", currency: "AOA", maximumFractionDigits: 0 })}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                    <TableRow className="bg-gray-50 font-bold border-t-2">
                      <TableCell colSpan={2} className="text-right">TOTAL</TableCell>
                      <TableCell className="text-center text-violet-700">{totalSales}</TableCell>
                      <TableCell className="text-center text-gray-400">-</TableCell>
                      <TableCell className="text-center">-</TableCell>
                      <TableCell className="text-right text-violet-700">
                        {totalRevenue.toLocaleString("pt-PT", { style: "currency", currency: "AOA", maximumFractionDigits: 0 })}
                      </TableCell>
                      <TableCell className="text-right text-gray-400">-</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {activeMainTab === "relatorios" && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-violet-50/50">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase">Total de Vendas</p>
                    <p className="text-2xl font-bold text-violet-700">{totalVendas}</p>
                  </div>
                  <div className="p-3 bg-violet-100 rounded-xl">
                    <ShoppingBag className="w-6 h-6 text-violet-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-emerald-50/50">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase">Receita Total</p>
                    <p className="text-2xl font-bold text-emerald-700">
                      {totalReceita.toLocaleString("pt-PT", { style: "currency", currency: "AOA", maximumFractionDigits: 0 })}
                    </p>
                  </div>
                  <div className="p-3 bg-emerald-100 rounded-xl">
                    <DollarSign className="w-6 h-6 text-emerald-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-blue-50/50">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase">Itens Vendidos</p>
                    <p className="text-2xl font-bold text-blue-700">{totalItens}</p>
                  </div>
                  <div className="p-3 bg-blue-100 rounded-xl">
                    <Package className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-orange-50/50">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase">Ticket Médio</p>
                    <p className="text-2xl font-bold text-orange-700">
                      {(totalVendas > 0 ? totalReceita / totalVendas : 0).toLocaleString("pt-PT", { style: "currency", currency: "AOA", maximumFractionDigits: 0 })}
                    </p>
                  </div>
                  <div className="p-3 bg-orange-100 rounded-xl">
                    <TrendingUp className="w-6 h-6 text-orange-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="border-0 shadow-lg">
            <CardContent className="p-4 md:p-6">
              <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                <Tabs
                  value={selectedPeriod}
                  onValueChange={(v) => setSelectedPeriod(v as any)}
                  className="w-full lg:w-auto"
                >
                  <TabsList className="grid grid-cols-5 w-full lg:w-auto bg-gray-100/80 p-1 rounded-xl">
                    <TabsTrigger value="today" className="text-xs rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">
                      <Calendar className="w-3 h-3 mr-1.5" />
                      Hoje
                    </TabsTrigger>
                    <TabsTrigger value="week" className="text-xs rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">
                      <Calendar className="w-3 h-3 mr-1.5" />
                      Semana
                    </TabsTrigger>
                    <TabsTrigger value="month" className="text-xs rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">
                      <Calendar className="w-3 h-3 mr-1.5" />
                      Mês
                    </TabsTrigger>
                    <TabsTrigger value="year" className="text-xs rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">
                      <Calendar className="w-3 h-3 mr-1.5" />
                      Ano
                    </TabsTrigger>
                    <TabsTrigger value="custom" className="text-xs rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">
                      <Calendar className="w-3 h-3 mr-1.5" />
                      Personalizado
                    </TabsTrigger>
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
                        {months.map((month, index) => (
                          <SelectItem key={month} value={`${currentYear}-${String(index + 1).padStart(2, "0")}`}>
                            {month} {currentYear}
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
                        {years.map((year) => (
                          <SelectItem key={year} value={year}>{year}</SelectItem>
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

                  <div className="relative flex-1 min-w-[150px]">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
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
            <Card className="border-0 shadow-lg">
              <CardContent className="p-12">
                <div className="flex flex-col items-center text-center">
                  <div className="p-4 bg-gray-100 rounded-full mb-4">
                    <BarChart3 className="w-12 h-12 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Nenhum relatório disponível</h3>
                  <p className="text-sm text-gray-500 max-w-md">
                    {selectedPeriod === "today" && "Nenhuma venda registrada hoje."}
                    {selectedPeriod === "week" && "Nenhuma venda registrada nos últimos 7 dias."}
                    {selectedPeriod === "month" && `Nenhuma venda registrada em ${months[parseInt(selectedMonth.split("-")[1]) - 1]}.`}
                    {selectedPeriod === "year" && `Nenhuma venda registrada em ${selectedYear}.`}
                    {selectedPeriod === "custom" && "Nenhuma venda registrada no período selecionado."}
                  </p>
                  <Button variant="outline" onClick={() => setSelectedPeriod("today")} className="mt-4 border-violet-200 text-violet-600 hover:bg-violet-50">
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Ver hoje
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {Object.entries(grouped)
                .filter(([_, group]) => {
                  if (!searchTerm) return true;
                  return group.some((p) => p?.name_product?.toLowerCase().includes(searchTerm.toLowerCase()));
                })
                .map(([date, group]) => {
                  const filteredGroup = group.filter((p) => p?.name_product?.toLowerCase().includes(searchTerm.toLowerCase()));
                  if (searchTerm && filteredGroup.length === 0) return null;

                  const groupTotal = group.reduce((acc, p) => {
                    return acc + (parseFloat(p.price) || 0) * (parseFloat(p.quantity) || 0);
                  }, 0);
                  const isToday = date === format(new Date(), "yyyy-MM-dd");

                  return (
                    <Card key={date} className="border-0 shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
                      <CardHeader className="bg-gradient-to-r from-violet-50 to-purple-50 border-b border-violet-100/50 py-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="p-1.5 bg-violet-200 rounded-lg">
                              <Calendar className="w-4 h-4 text-violet-700" />
                            </div>
                            <CardTitle className="text-base">
                              {isToday ? "📅 Hoje" : getFormattedDate(parseISO(date))}
                            </CardTitle>
                            {isToday && (
                              <Badge className="bg-violet-500 text-white border-0 text-xs">
                                <Sparkles className="w-3 h-3 mr-1" />
                                Atual
                              </Badge>
                            )}
                          </div>
                          <Badge className="bg-violet-100 text-violet-700 border-0 text-xs px-3 py-1.5">
                            {group.length} {group.length === 1 ? "venda" : "vendas"} •{" "}
                            {groupTotal.toLocaleString("pt-PT", { style: "currency", currency: "AOA", maximumFractionDigits: 0 })}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="p-0">
                        <div className="overflow-x-auto">
                          <Table>
                            <TableHeader className="bg-gray-50/80">
                              <TableRow>
                                <TableHead className="text-xs font-semibold text-gray-600">Operador</TableHead>
                                <TableHead className="text-xs font-semibold text-gray-600">Produto</TableHead>
                                <TableHead className="text-xs font-semibold text-gray-600">Categoria</TableHead>
                                <TableHead className="text-xs font-semibold text-gray-600 text-right">Preço</TableHead>
                                <TableHead className="text-xs font-semibold text-gray-600 text-center">Qtd</TableHead>
                                <TableHead className="text-xs font-semibold text-gray-600">Expiração</TableHead>
                                <TableHead className="text-xs font-semibold text-gray-600">Vendido em</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {filteredGroup.map((p) => (
                                <TableRow key={p.id_product || p.id} className="hover:bg-violet-50/50 transition-colors">
                                  <TableCell>
                                    <div className="flex items-center gap-2">
                                      <div className="p-1 bg-violet-100 rounded-full">
                                        <User className="w-3 h-3 text-violet-600" />
                                      </div>
                                      <span className="text-sm font-medium">{getOperadorNome(p)}</span>
                                    </div>
                                  </TableCell>
                                  <TableCell>
                                    <span className="font-medium">{p.name_product}</span>
                                  </TableCell>
                                  <TableCell>
                                    <Badge variant="outline" className="bg-gray-50 text-xs">
                                      {p.category || "-"}
                                    </Badge>
                                  </TableCell>
                                  <TableCell className="text-right font-medium">
                                    {parseFloat(p.price).toLocaleString("pt-PT", { style: "currency", currency: "AOA" })}
                                  </TableCell>
                                  <TableCell className="text-center">
                                    <Badge className="bg-gray-100 text-gray-700 border-0">
                                      {p.quantity}
                                    </Badge>
                                  </TableCell>
                                  <TableCell>
                                    <div className="flex items-center gap-1 text-sm text-gray-500">
                                      <Calendar className="w-3 h-3" />
                                      {p.date_validate ? getFormattedDate(p.date_validate) : "-"}
                                    </div>
                                  </TableCell>
                                  <TableCell>
                                    <div className="flex items-center gap-1 text-sm text-gray-500">
                                      <Clock className="w-3 h-3" />
                                      {p.created_at ? getDateTime(p.created_at) : "-"}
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
                })}
            </div>
          )}

          {filteredProducts.length > 0 && (
            <Card className="border-0 shadow-lg bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600">
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-white">
                  <div>
                    <p className="text-sm text-white/70">Total de Vendas</p>
                    <p className="text-2xl font-bold">{totalVendas}</p>
                    <p className="text-xs text-white/50">
                      {selectedPeriod === "today" && "hoje"}
                      {selectedPeriod === "week" && "nos últimos 7 dias"}
                      {selectedPeriod === "month" && `em ${months[parseInt(selectedMonth.split("-")[1]) - 1]}`}
                      {selectedPeriod === "year" && `em ${selectedYear}`}
                      {selectedPeriod === "custom" && "no período selecionado"}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-white/70">Receita Total</p>
                    <p className="text-2xl font-bold">
                      {totalReceita.toLocaleString("pt-PT", { style: "currency", currency: "AOA", maximumFractionDigits: 0 })}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-white/70">Ticket Médio</p>
                    <p className="text-2xl font-bold">
                      {(totalVendas > 0 ? totalReceita / totalVendas : 0).toLocaleString("pt-PT", { style: "currency", currency: "AOA", maximumFractionDigits: 0 })}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}

      {activeMainTab === "saft" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="border-0 shadow-lg bg-gradient-to-br from-violet-600 to-purple-600 text-white">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-white/70">Exportações</p>
                    <p className="text-2xl font-bold">{saftHistory.length}</p>
                  </div>
                  <FileText className="w-8 h-8 text-white/50" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg bg-gradient-to-br from-emerald-600 to-green-600 text-white">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-white/70">Válidos</p>
                    <p className="text-2xl font-bold">{saftHistory.filter((s) => s.status === "valido").length}</p>
                  </div>
                  <CheckCircle className="w-8 h-8 text-white/50" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-600 to-blue-700 text-white">
              <CardContent className="p-5">
                <div>
                  <p className="text-sm text-white/70">Faturas</p>
                  <p className="text-2xl font-bold">{totalFaturasSaft}</p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg bg-gradient-to-br from-orange-600 to-red-600 text-white">
              <CardContent className="p-5">
                <div>
                  <p className="text-sm text-white/70">Valor Total</p>
                  <p className="text-2xl font-bold">
                    {totalValorSaft.toLocaleString("pt-PT", { style: "currency", currency: "AOA" })}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="border-0 shadow-lg">
            <CardContent className="p-4 md:p-6">
              <div className="flex flex-wrap items-center gap-4">
                <Tabs
                  value={selectedPeriod}
                  onValueChange={(v) => setSelectedPeriod(v as any)}
                  className="w-full lg:w-auto"
                >
                  <TabsList className="grid grid-cols-5 w-full lg:w-auto bg-gray-100/80 p-1 rounded-xl">
                    <TabsTrigger value="today" className="text-xs rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">
                      <Calendar className="w-3 h-3 mr-1.5" />
                      Hoje
                    </TabsTrigger>
                    <TabsTrigger value="week" className="text-xs rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">
                      <Calendar className="w-3 h-3 mr-1.5" />
                      Semana
                    </TabsTrigger>
                    <TabsTrigger value="month" className="text-xs rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">
                      <Calendar className="w-3 h-3 mr-1.5" />
                      Mês
                    </TabsTrigger>
                    <TabsTrigger value="year" className="text-xs rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">
                      <Calendar className="w-3 h-3 mr-1.5" />
                      Ano
                    </TabsTrigger>
                    <TabsTrigger value="custom" className="text-xs rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">
                      <Calendar className="w-3 h-3 mr-1.5" />
                      Personalizado
                    </TabsTrigger>
                  </TabsList>
                </Tabs>

                {selectedPeriod === "month" && (
                  <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                    <SelectTrigger className="w-full lg:w-40 h-9 border-0 bg-gray-100/80 rounded-lg">
                      <CalendarDays className="w-3.5 h-3.5 mr-2 text-gray-500" />
                      <SelectValue placeholder="Mês" />
                    </SelectTrigger>
                    <SelectContent>
                      {months.map((month, index) => (
                        <SelectItem key={month} value={`${currentYear}-${String(index + 1).padStart(2, "0")}`}>
                          {month} {currentYear}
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
                      {years.map((year) => (
                        <SelectItem key={year} value={year}>{year}</SelectItem>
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
                      <TableHead className="text-xs font-semibold text-gray-600">Período</TableHead>
                      <TableHead className="text-xs font-semibold text-gray-600">Data Exportação</TableHead>
                      <TableHead className="text-xs font-semibold text-gray-600">Operador</TableHead>
                      <TableHead className="text-xs font-semibold text-gray-600 text-right">Nº Faturas</TableHead>
                      <TableHead className="text-xs font-semibold text-gray-600 text-right">Total</TableHead>
                      <TableHead className="text-xs font-semibold text-gray-600">Status</TableHead>
                      <TableHead className="text-xs font-semibold text-gray-600 text-right">Ações</TableHead>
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
                          <TableCell className="text-sm">{getDateTime(saft.dataExportacao)}</TableCell>
                          <TableCell className="text-sm">
                            <div className="flex items-center gap-2">
                              <User className="w-3 h-3 text-gray-400" />
                              {saft.operador}
                            </div>
                          </TableCell>
                          <TableCell className="text-sm text-right font-medium">{saft.numFaturas}</TableCell>
                          <TableCell className="text-sm text-right font-medium">
                            {saft.total.toLocaleString("pt-PT", { style: "currency", currency: "AOA" })}
                          </TableCell>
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
                              <Eye className="w-3 h-3 mr-1" />
                              Detalhes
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
                      {totalFaturasSaft} faturas •{" "}
                      {totalValorSaft.toLocaleString("pt-PT", { style: "currency", currency: "AOA" })}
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
                <div className="flex justify-between text-sm border-b pb-2">
                  <span className="text-gray-500">Período</span>
                  <span className="font-medium">{selectedSaft.periodo}</span>
                </div>
                <div className="flex justify-between text-sm border-b pb-2">
                  <span className="text-gray-500">Data Exportação</span>
                  <span className="font-medium">{getDateTime(selectedSaft.dataExportacao)}</span>
                </div>
                <div className="flex justify-between text-sm border-b pb-2">
                  <span className="text-gray-500">Operador</span>
                  <span className="font-medium">{selectedSaft.operador}</span>
                </div>
                <div className="flex justify-between text-sm border-b pb-2">
                  <span className="text-gray-500">Nº Faturas</span>
                  <span className="font-medium">{selectedSaft.numFaturas}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Valor Total</span>
                  <span className="font-bold text-emerald-600 text-lg">
                    {selectedSaft.total.toLocaleString("pt-PT", { style: "currency", currency: "AOA" })}
                  </span>
                </div>
                <div className="flex justify-between text-sm pt-2 border-t">
                  <span className="text-gray-500">Status</span>
                  <Badge
                    className={
                      selectedSaft.status === "valido"
                        ? "bg-emerald-100 text-emerald-700 border-0"
                        : "bg-red-100 text-red-700 border-0"
                    }
                  >
                    {selectedSaft.status === "valido" ? "✅ Válido" : "❌ Erro"}
                  </Badge>
                </div>
              </div>
            </div>
          )}
          <div className="flex justify-end">
            <Button variant="outline" onClick={() => setShowSaftDetails(false)}>
              Fechar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Relatorios;