import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { format, subDays } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  Line, LineChart, Bar, BarChart, Pie, PieChart as RePieChart,
  Cell, XAxis, YAxis, CartesianGrid,
} from "recharts";
import { toast } from "sonner";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent,
} from "@/components/ui/chart";

import { useAuthStore } from "@/modules/services/store/auth-store";
import { clientRoutes } from "@/modules/services/api/clients";
import { dividaRoutes } from "@/modules/services/api/dividas";
import { vendaRoutes } from "@/modules/services/api/vendas";
import { api } from "@/modules/services/api/axios";

import {
  Activity, DollarSign, Factory, Package, PieChart as PieIcon,
  RefreshCw, ShoppingCart, TrendingUp, Wallet, CheckCircle2,
  UserPlus, CreditCard
} from "lucide-react";

type UserRole = "ADMINISTRADOR" | "OPERADOR" | "GERENTE";

/* ─────────── HELPERS ─────────── */
const money = (v: number) =>
  new Intl.NumberFormat("pt-AO", { style: "currency", currency: "AOA", maximumFractionDigits: 0 }).format(v || 0);

const getRangeStart = (range: string): Date | null => {
  const now = new Date();
  switch (range) {
    case "week": return subDays(now, 7);
    case "month": return subDays(now, 30);
    case "quarter": return subDays(now, 90);
    case "year": return subDays(now, 365);
    default: return null;
  }
};

/* ─────────── KPI (compacto, 1 linha) ─────────── */
const Kpi = ({ label, value, icon, tone = "slate" }: {
  label: string; value: string | number; icon: React.ReactNode; tone?: "slate" | "emerald" | "rose" | "amber";
}) => {
  const tones = {
    slate: "text-slate-600 bg-slate-100",
    emerald: "text-emerald-600 bg-emerald-100",
    rose: "text-rose-600 bg-rose-100",
    amber: "text-amber-600 bg-amber-100",
  };
  return (
    <Card className="border-slate-200 shadow-none">
      <CardContent className="p-4 flex items-center gap-3">
        <div className={`size-10 rounded-lg flex items-center justify-center shrink-0 ${tones[tone]}`}>
          {icon}
        </div>
        <div className="min-w-0">
          <p className="text-xs text-slate-500 truncate">{label}</p>
          <p className="text-lg font-semibold text-slate-900 tabular-nums truncate">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
};

/* ─────────── GRÁFICO 1: Evolução de Vendas ─────────── */
const SalesEvolutionChart = ({ vendas, loading }: { vendas: any[]; loading?: boolean }) => {
  const chartData = useMemo(() => {
    const days = Array.from({ length: 14 }, (_, i) => {
      const d = subDays(new Date(), i);
      return d.toISOString().split("T")[0];
    }).reverse();

    return days.map((date) => {
      const dayVendas = (vendas || []).filter(
        (v) => (v.date_venda || v.created_at)?.toString().split("T")[0] === date
      );
      const total = dayVendas.reduce(
        (sum, v) => sum + (parseFloat(v.price) || 0) * (parseFloat(v.quantity) || 1),
        0
      );
      return { data: format(new Date(date), "dd/MM"), valor: total };
    });
  }, [vendas]);

  const total = chartData.reduce((a, d) => a + d.valor, 0);

  return (
    <Card className="border-slate-200 shadow-none">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-base font-semibold text-slate-900">Evolução de Vendas</CardTitle>
            <CardDescription className="text-xs">Últimos 14 dias · <strong>{money(total)}</strong></CardDescription>
          </div>
          <TrendingUp className="size-4 text-slate-400" />
        </div>
      </CardHeader>
      <CardContent className="pt-2">
        {loading ? (
          <Skeleton className="h-[280px] w-full" />
        ) : (
          <ChartContainer
            config={{ valor: { label: "Vendas", color: "#0f172a" } }}
            className="h-[280px] w-full"
          >
            <LineChart data={chartData}>
              <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="data" tickLine={false} axisLine={false} fontSize={11} />
              <YAxis tickLine={false} axisLine={false} fontSize={11} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
              <ChartTooltip content={<ChartTooltipContent formatter={(v) => money(v as number)} />} />
              <Line type="monotone" dataKey="valor" stroke="#0f172a" strokeWidth={2.5} dot={false} />
            </LineChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
};

/* ─────────── GRÁFICO 2: Status de Dívidas ─────────── */
const DebtsStatusChart = ({ paid, unpaid, loading }: { paid: number; unpaid: number; loading?: boolean }) => {
  const data = [
    { name: "Pagas", value: paid },
    { name: "Não pagas", value: unpaid },
  ];
  const COLORS = ["#10b981", "#ef4444"];
  const total = paid + unpaid;

  return (
    <Card className="border-slate-200 shadow-none">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-base font-semibold text-slate-900">Status de Dívidas</CardTitle>
            <CardDescription className="text-xs">{total} dívidas no total</CardDescription>
          </div>
          <PieIcon className="size-4 text-slate-400" />
        </div>
      </CardHeader>
      <CardContent className="pt-2">
        {loading ? (
          <Skeleton className="h-[280px] w-full" />
        ) : total === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <PieIcon className="size-10 mx-auto mb-2 opacity-30" />
            <p className="text-sm">Sem dívidas registadas</p>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <ChartContainer
              config={{
                Pagas: { label: "Pagas", color: COLORS[0] },
                "Não pagas": { label: "Não pagas", color: COLORS[1] },
              }}
              className="h-[200px] w-full"
            >
              <RePieChart>
                <ChartTooltip content={<ChartTooltipContent />} />
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {data.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                </Pie>
                <ChartLegend content={<ChartLegendContent />} />
              </RePieChart>
            </ChartContainer>
            <div className="grid grid-cols-2 gap-3 w-full mt-2">
              <div className="text-center p-2 rounded-lg bg-emerald-50">
                <p className="text-lg font-semibold text-emerald-600 tabular-nums">{paid}</p>
                <p className="text-xs text-emerald-700">Pagas</p>
              </div>
              <div className="text-center p-2 rounded-lg bg-rose-50">
                <p className="text-lg font-semibold text-rose-600 tabular-nums">{unpaid}</p>
                <p className="text-xs text-rose-700">Não pagas</p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

/* ─────────── GRÁFICO 3: Top Produtos ─────────── */
const TopProductsChart = ({ vendas, loading }: { vendas: any[]; loading?: boolean }) => {
  const chartData = useMemo(() => {
    if (!vendas?.length) return [];
    const map: Record<string, number> = {};
    vendas.forEach((v) => {
      const name = v.name_product || "Desconhecido";
      map[name] = (map[name] || 0) + (parseFloat(v.quantity) || 0);
    });
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  }, [vendas]);

  return (
    <Card className="border-slate-200 shadow-none">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-base font-semibold text-slate-900">Top 5 Produtos</CardTitle>
            <CardDescription className="text-xs">Por quantidade vendida</CardDescription>
          </div>
          <ShoppingCart className="size-4 text-slate-400" />
        </div>
      </CardHeader>
      <CardContent className="pt-2">
        {loading ? (
          <Skeleton className="h-[280px] w-full" />
        ) : chartData.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <Package className="size-10 mx-auto mb-2 opacity-30" />
            <p className="text-sm">Sem vendas registadas</p>
          </div>
        ) : (
          <ChartContainer
            config={{ value: { label: "Quantidade", color: "#0f172a" } }}
            className="h-[280px] w-full"
          >
            <BarChart data={chartData} layout="vertical" margin={{ left: 8, right: 16 }}>
              <CartesianGrid horizontal={false} strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis type="number" tickLine={false} axisLine={false} fontSize={11} />
              <YAxis
                dataKey="name"
                type="category"
                width={110}
                tickLine={false}
                axisLine={false}
                fontSize={11}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="value" fill="#0f172a" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
};

/* ─────────── GRÁFICO 4: Produção por Produto ─────────── */
const ProductionByProductChart = ({ producoes, loading }: { producoes: any[]; loading?: boolean }) => {
  const chartData = useMemo(() => {
    if (!producoes?.length) return [];
    const map: Record<string, number> = {};
    producoes.forEach((p) => {
      const name = p.produto?.name_product || "Outro";
      map[name] = (map[name] || 0) + (p.quantidade || 0);
    });
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  }, [producoes]);

  return (
    <Card className="border-slate-200 shadow-none">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-base font-semibold text-slate-900">Produção por Produto</CardTitle>
            <CardDescription className="text-xs">Total produzido (litros)</CardDescription>
          </div>
          <Factory className="size-4 text-slate-400" />
        </div>
      </CardHeader>
      <CardContent className="pt-2">
        {loading ? (
          <Skeleton className="h-[280px] w-full" />
        ) : chartData.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <Factory className="size-10 mx-auto mb-2 opacity-30" />
            <p className="text-sm">Sem produção registada</p>
          </div>
        ) : (
          <ChartContainer
            config={{ value: { label: "Litros", color: "#0f172a" } }}
            className="h-[280px] w-full"
          >
            <BarChart data={chartData} margin={{ left: 8, right: 8 }}>
              <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={10} interval={0} angle={-15} textAnchor="end" height={50} />
              <YAxis tickLine={false} axisLine={false} fontSize={11} />
              <ChartTooltip content={<ChartTooltipContent formatter={(v) => `${(v as number).toLocaleString()} L`} />} />
              <Bar dataKey="value" fill="#0f172a" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
};

/* ─────────── ATIVIDADES ─────────── */
const RecentActivities = ({ activities, loading }: { activities: any[]; loading?: boolean }) => {
  const iconFor = (tipo: string) => {
    const map: Record<string, React.ReactNode> = {
      cliente: <UserPlus className="size-4 text-slate-500" />,
      divida: <DollarSign className="size-4 text-slate-500" />,
      pagamento: <CreditCard className="size-4 text-slate-500" />,
      venda: <ShoppingCart className="size-4 text-slate-500" />,
      producao: <Factory className="size-4 text-slate-500" />,
    };
    return map[tipo] || <Activity className="size-4 text-slate-400" />;
  };

  return (
    <Card className="border-slate-200 shadow-none">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold text-slate-900">Atividades Recentes</CardTitle>
      </CardHeader>
      <CardContent className="pt-2">
        <ScrollArea className="h-[240px] pr-2">
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-10 w-full" />)}
            </div>
          ) : activities.length === 0 ? (
            <div className="text-center py-10 text-slate-400">
              <Activity className="size-10 mx-auto mb-2 opacity-30" />
              <p className="text-sm">Sem atividades</p>
            </div>
          ) : (
            <div className="space-y-1">
              {activities.slice(0, 8).map((a) => (
                <div key={a.id} className="flex items-start gap-3 p-2 rounded-lg hover:bg-slate-50">
                  <div className="size-8 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                    {iconFor(a.tipo)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">{a.descricao}</p>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5">
                      <span className="truncate">{a.usuario}</span>
                      <span>·</span>
                      <span>{a.timestamp}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
};

/* ─────────── VENDAS RECENTES ─────────── */
const RecentSales = ({ vendas, loading }: { vendas: any[]; loading?: boolean }) => {
  const recent = useMemo(() => {
    return [...(vendas || [])]
      .sort((a, b) => new Date(b.date_venda || b.created_at).getTime() - new Date(a.date_venda || a.created_at).getTime())
      .slice(0, 5);
  }, [vendas]);

  return (
    <Card className="border-slate-200 shadow-none">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold text-slate-900">Últimas Vendas</CardTitle>
      </CardHeader>
      <CardContent className="pt-2">
        {loading ? (
          <div className="space-y-2">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
        ) : recent.length === 0 ? (
          <div className="text-center py-10 text-slate-400">
            <ShoppingCart className="size-10 mx-auto mb-2 opacity-30" />
            <p className="text-sm">Sem vendas</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Produto</TableHead>
                <TableHead className="text-center">Qtd</TableHead>
                <TableHead className="text-right">Valor</TableHead>
                <TableHead className="hidden sm:table-cell">Data</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recent.map((v, i) => (
                <TableRow key={v.id || i}>
                  <TableCell className="font-medium truncate max-w-[120px]">{v.name_product}</TableCell>
                  <TableCell className="text-center">{v.quantity}</TableCell>
                  <TableCell className="text-right tabular-nums">{money((v.price || 0) * (v.quantity || 1))}</TableCell>
                  <TableCell className="hidden sm:table-cell text-slate-500 text-sm">
                    {v.date_venda ? format(new Date(v.date_venda), "dd/MM/yyyy") : "—"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
};

/* ─────────── DASHBOARD ─────────── */
export default function Dashboard() {
  const { user } = useAuthStore();
  const [timeRange, setTimeRange] = useState("month");
  const [refreshing, setRefreshing] = useState(false);
  const userRole = (user?.role as UserRole) || "OPERADOR";
  const isAdmin = userRole === "ADMINISTRADOR";

  const { data: producoes, isLoading: producoesLoading } = useQuery({
    queryKey: ["producoes"],
    queryFn: async () => (await api.get("/producao/getAll")).data?.producoes || [],
    enabled: userRole !== "OPERADOR",
  });

  const { data: clients } = useQuery({
    queryKey: ["clients"],
    queryFn: async () => (await clientRoutes.getAll()) || [],
    enabled: userRole !== "OPERADOR",
  });

  const { data: dividas, isLoading: dividasLoading } = useQuery({
    queryKey: ["dividas"],
    queryFn: async () => (await dividaRoutes.getAll())?.dividas || [],
    enabled: userRole !== "OPERADOR",
  });

  const { data: vendas, isLoading: vendasLoading } = useQuery({
    queryKey: ["vendas"],
    queryFn: async () => {
      const r = await vendaRoutes.getAll();
      if (Array.isArray(r)) return r;
      if (r?.data) return r.data;
      if (r?.vendas) return r.vendas;
      return [];
    },
  });

  const rangeStart = useMemo(() => getRangeStart(timeRange), [timeRange]);

  const filteredVendas = useMemo(() => {
    if (!rangeStart || !vendas) return vendas || [];
    return vendas.filter((v: any) => {
      const d = new Date(v.date_venda || v.created_at);
      return !isNaN(d.getTime()) && d >= rangeStart;
    });
  }, [vendas, rangeStart]);

  const stats = useMemo(() => {
    const totalSales = filteredVendas.length;
    const totalSalesValue = filteredVendas.reduce(
      (acc: number, v: any) => acc + (v.price || 0) * (v.quantity || 1),
      0
    );
    const paid = dividas?.filter((d: any) => d.approval === "PAGAS").length || 0;
    const unpaid = dividas?.filter((d: any) => d.approval === "NAO_PAGAS").length || 0;
    const ticket = totalSales > 0 ? totalSalesValue / totalSales : 0;
    const taxa = dividas && dividas.length > 0 ? Math.round((paid / dividas.length) * 100) : 0;

    return { totalSales, totalSalesValue, paid, unpaid, ticket, taxa };
  }, [filteredVendas, dividas]);

  const activities = useMemo(() => {
    const list: any[] = [];
    if (clients) clients.slice(-3).forEach((c: any) => {
      list.push({ id: `c-${c.id_client || c.id}`, tipo: "cliente", descricao: `Novo cliente: ${c.name}`, usuario: "Sistema", timestamp: format(new Date(c.created_at || new Date()), "HH:mm"), _raw: new Date(c.created_at || new Date()) });
    });
    if (dividas) dividas.slice(-3).forEach((d: any) => {
      list.push({ id: `d-${d.id_divida || d.id}`, tipo: d.approval === "PAGAS" ? "pagamento" : "divida", descricao: `${d.approval === "PAGAS" ? "Pagamento" : "Dívida"} de ${d.clients?.name || "cliente"}`, usuario: "Sistema", timestamp: format(new Date(d.date || d.created_at || new Date()), "HH:mm"), _raw: new Date(d.date || d.created_at || new Date()) });
    });
    if (producoes) producoes.slice(-3).forEach((p: any) => {
      list.push({ id: `p-${p.id}`, tipo: "producao", descricao: `Produção: ${p.quantidade}L`, usuario: p.responsavel?.name || "Sistema", timestamp: format(new Date(p.data_producao || new Date()), "HH:mm"), _raw: new Date(p.data_producao || new Date()) });
    });
    return list.sort((a, b) => b._raw.getTime() - a._raw.getTime()).slice(0, 8);
  }, [clients, dividas, producoes]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await Promise.all([clientRoutes.getAll(), dividaRoutes.getAll(), vendaRoutes.getAll()]);
      toast.success("Dados atualizados");
    } catch { toast.error("Erro ao atualizar"); }
    finally { setTimeout(() => setRefreshing(false), 500); }
  };

  /* ─── OPERADOR: versão simples (sem gráficos admin) ─── */
  if (!isAdmin && userRole === "OPERADOR") {
    return (
      <div className="p-4 md:p-6 space-y-4">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">Dashboard</h1>
          <p className="text-sm text-slate-500">{format(new Date(), "EEEE, d 'de' MMMM", { locale: ptBR })}</p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Kpi label="Minhas vendas" value={stats.totalSales} icon={<ShoppingCart className="size-4" />} tone="emerald" />
          <Kpi label="Valor vendido" value={money(stats.totalSalesValue)} icon={<Wallet className="size-4" />} tone="emerald" />
        </div>
        <SalesEvolutionChart vendas={filteredVendas} loading={vendasLoading} />
        <RecentSales vendas={vendas || []} loading={vendasLoading} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">Dashboard</h1>
          <p className="text-sm text-slate-500">{format(new Date(), "EEEE, d 'de' MMMM 'de' yyyy", { locale: ptBR })}</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-[140px] h-9"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="week">Últimos 7 dias</SelectItem>
              <SelectItem value="month">Últimos 30 dias</SelectItem>
              <SelectItem value="quarter">Últimos 90 dias</SelectItem>
              <SelectItem value="year">Último ano</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="icon" onClick={handleRefresh} disabled={refreshing}>
            <RefreshCw className={`size-4 ${refreshing ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </div>

      {/* KPIs compactos */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Kpi label="Vendas no período" value={stats.totalSales} icon={<ShoppingCart className="size-4" />} tone="emerald" />
        <Kpi label="Valor vendido" value={money(stats.totalSalesValue)} icon={<Wallet className="size-4" />} tone="emerald" />
        <Kpi label="Dívidas não pagas" value={stats.unpaid} icon={<DollarSign className="size-4" />} tone="rose" />
        <Kpi label="Taxa de pagamento" value={`${stats.taxa}%`} icon={<CheckCircle2 className="size-4" />} tone="amber" />
      </div>

      {/* GRÁFICOS — grid 2x2 grande */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SalesEvolutionChart vendas={filteredVendas} loading={vendasLoading} />
        <DebtsStatusChart paid={stats.paid} unpaid={stats.unpaid} loading={dividasLoading} />
        <TopProductsChart vendas={vendas || []} loading={vendasLoading} />
        <ProductionByProductChart producoes={producoes || []} loading={producoesLoading} />
      </div>

      {/* Atividades + vendas recentes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <RecentActivities activities={activities} loading={dividasLoading || vendasLoading} />
        <RecentSales vendas={vendas || []} loading={vendasLoading} />
      </div>
    </div>
  );
}