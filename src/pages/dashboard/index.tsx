import { useState, useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  Line,
  LineChart,
  Bar,
  BarChart,
  Pie,
  PieChart as RePieChart,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { useAuthStore } from "@/modules/services/store/auth-store";

import { clientRoutes } from "@/modules/services/api/clients";
import { dividaRoutes } from "@/modules/services/api/dividas";
import { userRoutes } from "@/modules/services/api/user";
import { vendaRoutes } from "@/modules/services/api/vendas";
import { productRoutes } from "@/modules/services/api/product";
import { estoqueRoutes } from "@/modules/services/api/estoque";
import { api } from "@/modules/services/api/axios";
import { useNavigate } from "react-router-dom";
import {
  Activity,
  BarChart3,
  CreditCard,
  DollarSign,
  PieChart,
  ReceiptText,
  RefreshCw,
  Target,
  TrendingDown,
  TrendingUp,
  UserPlus,
  Users,
  ShoppingCart,
  Clock,
  CheckCircle2,
  AlertCircle,
  Wallet,
  Factory,
  Package,
  FlaskConical,
  Beaker,
  ArrowRight,
} from "lucide-react";

type UserRole = "ADMINISTRADOR" | "OPERADOR" | "GERENTE";

/* ─────────────────────────── HELPERS ─────────────────────────── */

const money = (v: number) =>
  new Intl.NumberFormat("pt-AO", {
    style: "currency",
    currency: "AOA",
    maximumFractionDigits: 0,
  }).format(v || 0);

const getRangeStart = (range: string): Date | null => {
  const now = new Date();
  switch (range) {
    case "week": {
      const d = new Date(now);
      d.setDate(d.getDate() - 7);
      return d;
    }
    case "month": {
      const d = new Date(now);
      d.setMonth(d.getMonth() - 1);
      return d;
    }
    case "quarter": {
      const d = new Date(now);
      d.setMonth(d.getMonth() - 3);
      return d;
    }
    case "year": {
      const d = new Date(now);
      d.setFullYear(d.getFullYear() - 1);
      return d;
    }
    default:
      return null;
  }
};

/* ─────────────────────────── CHARTS ─────────────────────────── */

const DonutChart = ({
  data,
  title,
}: {
  data: { name: string; value: number }[];
  title: string;
}) => {
  const COLORS = [
    "hsl(var(--chart-1))",
    "hsl(var(--chart-2))",
    "hsl(var(--chart-3))",
    "hsl(var(--chart-4))",
    "hsl(var(--chart-5))",
  ];

  if (data.every((d) => d.value === 0)) {
    return (
      <div className="text-center py-6 text-muted-foreground">
        <PieChart className="size-10 mx-auto mb-2 opacity-30" />
        <p className="text-sm">Sem dados para {title.toLowerCase()}</p>
      </div>
    );
  }

  const config = data.reduce(
    (acc, d, i) => ({
      ...acc,
      [d.name]: { label: d.name, color: COLORS[i % COLORS.length] },
    }),
    {} as Record<string, { label: string; color: string }>
  );

  return (
    <ChartContainer config={config} className="h-[200px] w-full">
      <RePieChart>
        <ChartTooltip content={<ChartTooltipContent />} />
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={50}
          outerRadius={80}
          paddingAngle={2}
          dataKey="value"
        >
          {data.map((entry, index) => (
            <Cell
              key={entry.name}
              fill={COLORS[index % COLORS.length]}
            />
          ))}
        </Pie>
        <ChartLegend content={<ChartLegendContent />} />
      </RePieChart>
    </ChartContainer>
  );
};

/* ─────────────────────────── STAT CARD ─────────────────────────── */

const StatCard = ({
  title,
  value,
  icon,
  trend,
  trendValue,
  color = "violet",
  loading,
}: {
  title: string;
  value: number | string;
  icon?: React.ReactNode;
  trend?: "up" | "down";
  trendValue?: string;
  color?: string;
  loading?: boolean;
}) => {
  const colorClasses: Record<string, string> = {
    violet: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
    blue: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    green: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    red: "bg-red-500/10 text-red-600 dark:text-red-400",
    orange: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
  };

  return (
    <Card>
      <CardContent className="p-5">
        {loading ? (
          <div className="space-y-2">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-8 w-28" />
          </div>
        ) : (
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-sm text-muted-foreground truncate">{title}</p>
              <p className="text-xl lg:text-2xl font-semibold mt-1 truncate tracking-tight tabular-nums">
                {typeof value === "number" ? value.toLocaleString() : value}
              </p>
              {trend && trendValue && (
                <div className="flex items-center gap-1 mt-1.5">
                  {trend === "up" ? (
                    <TrendingUp className="size-3.5 text-emerald-500" />
                  ) : (
                    <TrendingDown className="size-3.5 text-red-500" />
                  )}
                  <span
                    className={`text-xs font-medium ${
                      trend === "up" ? "text-emerald-600" : "text-red-600"
                    }`}
                  >
                    {trendValue}
                  </span>
                </div>
              )}
            </div>
            <div
              className={`size-10 rounded-xl flex items-center justify-center shrink-0 ${colorClasses[color]}`}
            >
              {icon}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

/* ─────────────────────────── SECTION HEADER ─────────────────────────── */

const SectionHeader = ({ title }: { title: string }) => (
  <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider pt-2">
    {title}
  </h2>
);

/* ─────────────────────────── ACTIVITY ─────────────────────────── */

const RecentActivityCard = ({
  activities,
  loading,
  role,
}: {
  activities: any[];
  loading?: boolean;
  role?: UserRole;
}) => {
  const getActivityIcon = (tipo: string) => {
    const icons: Record<string, React.ReactNode> = {
      cliente: <UserPlus className="size-4 text-blue-500" />,
      divida: <DollarSign className="size-4 text-orange-500" />,
      usuario: <Users className="size-4 text-violet-500" />,
      pagamento: <CreditCard className="size-4 text-emerald-500" />,
      venda: <ShoppingCart className="size-4 text-emerald-500" />,
      producao: <Factory className="size-4 text-blue-500" />,
    };
    return icons[tipo] || <Activity className="size-4 text-muted-foreground" />;
  };

  const filteredActivities = useMemo(() => {
    if (role === "OPERADOR") {
      return activities.filter(
        (a) => a.tipo === "venda" || a.tipo === "pagamento"
      );
    }
    return activities;
  }, [activities, role]);

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Activity className="size-4 text-muted-foreground" />
          Atividades Recentes
        </CardTitle>
        {role === "OPERADOR" && (
          <CardDescription className="text-xs">
            Suas atividades de venda
          </CardDescription>
        )}
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[280px] pr-2">
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-3">
                  <Skeleton className="size-8 rounded-full" />
                  <div className="space-y-1 flex-1">
                    <Skeleton className="h-3 w-3/4" />
                    <Skeleton className="h-2 w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredActivities.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Activity className="size-10 mx-auto mb-3 opacity-20" />
              <p className="text-sm">Nenhuma atividade recente</p>
            </div>
          ) : (
            <div className="space-y-1">
              {filteredActivities.slice(0, 8).map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-start gap-3 p-2 rounded-lg hover:bg-accent transition-colors"
                >
                  <div className="size-8 rounded-full bg-muted flex items-center justify-center shrink-0">
                    {getActivityIcon(activity.tipo)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {activity.descricao}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5 text-xs text-muted-foreground">
                      <span className="truncate">{activity.usuario}</span>
                      <span>·</span>
                      <span className="shrink-0">{activity.timestamp}</span>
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

/* ─────────────────────────── SALES CHART ─────────────────────────── */

const salesConfig = {
  valor: { label: "Valor", color: "hsl(var(--chart-1))" },
};

const SalesChart = ({
  vendas,
  loading,
}: {
  vendas: any[];
  loading?: boolean;
}) => {
  const chartData = useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - i);
      return date.toISOString().split("T")[0];
    }).reverse();

    return last7Days.map((date) => {
      const dayVendas = (vendas || []).filter(
        (v) => (v.date_venda || v.created_at)?.toString().split("T")[0] === date
      );
      const total = dayVendas.reduce(
        (sum: number, v: any) =>
          sum + (parseFloat(v.price) || 0) * (parseFloat(v.quantity) || 1),
        0
      );
      return { data: format(new Date(date), "dd/MM"), valor: total };
    });
  }, [vendas]);

  const total = chartData.reduce((acc, d) => acc + d.valor, 0);

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <TrendingUp className="size-4 text-muted-foreground" />
          Vendas — Últimos 7 Dias
        </CardTitle>
        <CardDescription className="text-xs">
          Total no período: <strong>{money(total)}</strong>
        </CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-[250px] w-full" />
        ) : (
          <ChartContainer config={salesConfig} className="h-[250px] w-full">
            <LineChart data={chartData}>
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis dataKey="data" tickLine={false} axisLine={false} fontSize={12} />
              <YAxis tickLine={false} axisLine={false} fontSize={12} />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    formatter={(value) => money(value as number)}
                  />
                }
              />
              <Line
                type="monotone"
                dataKey="valor"
                stroke="var(--color-valor)"
                strokeWidth={2.5}
                dot={false}
              />
            </LineChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
};

/* ─────────────────────────── PRODUCTION CHART ─────────────────────────── */

const productionConfig = {
  litros: { label: "Litros", color: "hsl(var(--chart-2))" },
};

const ProductionChart = ({
  producoes,
  loading,
}: {
  producoes: any[];
  loading?: boolean;
}) => {
  const chartData = useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - i);
      return date.toISOString().split("T")[0];
    }).reverse();

    return last7Days.map((date) => {
      const dayProducoes = (producoes || []).filter(
        (p) => p.data_producao?.toString().split("T")[0] === date
      );
      return {
        data: format(new Date(date), "dd/MM"),
        litros: dayProducoes.reduce(
          (sum: number, p: any) => sum + (p.quantidade || 0),
          0
        ),
      };
    });
  }, [producoes]);

  const total = chartData.reduce((acc, d) => acc + d.litros, 0);

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Factory className="size-4 text-muted-foreground" />
          Produção — Últimos 7 Dias
        </CardTitle>
        <CardDescription className="text-xs">
          Total no período: <strong>{total.toLocaleString()} L</strong>
        </CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-[250px] w-full" />
        ) : (
          <ChartContainer config={productionConfig} className="h-[250px] w-full">
            <BarChart data={chartData}>
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis dataKey="data" tickLine={false} axisLine={false} fontSize={12} />
              <YAxis tickLine={false} axisLine={false} fontSize={12} />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    formatter={(value) => `${(value as number).toLocaleString()} L`}
                  />
                }
              />
              <Bar dataKey="litros" fill="var(--color-litros)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
};

/* ─────────────────────────── TOP PRODUCTS ─────────────────────────── */

const TopProductsChart = ({
  vendas,
  loading,
}: {
  vendas: any[];
  loading?: boolean;
}) => {
  const COLORS = [
    "hsl(var(--chart-1))",
    "hsl(var(--chart-2))",
    "hsl(var(--chart-3))",
    "hsl(var(--chart-4))",
    "hsl(var(--chart-5))",
  ];

  const chartData = useMemo(() => {
    if (!vendas?.length) return [];
    const productMap: Record<string, number> = {};
    vendas.forEach((v) => {
      const name = v.name_product || "Desconhecido";
      productMap[name] = (productMap[name] || 0) + (parseFloat(v.quantity) || 0);
    });
    return Object.entries(productMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  }, [vendas]);

  const config = chartData.reduce(
    (acc, d, i) => ({
      ...acc,
      [d.name]: { label: d.name, color: COLORS[i % COLORS.length] },
    }),
    {} as Record<string, { label: string; color: string }>
  );

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <ShoppingCart className="size-4 text-muted-foreground" />
          Top 5 Produtos Vendidos
        </CardTitle>
        <CardDescription className="text-xs">
          Por quantidade vendida
        </CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-[250px] w-full" />
        ) : chartData.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Package className="size-10 mx-auto mb-2 opacity-30" />
            <p className="text-sm">Sem dados de vendas</p>
          </div>
        ) : (
          <ChartContainer config={config} className="h-[250px] w-full">
            <BarChart data={chartData} layout="vertical" margin={{ left: 12 }}>
              <CartesianGrid horizontal={false} strokeDasharray="3 3" />
              <XAxis type="number" tickLine={false} axisLine={false} fontSize={12} />
              <YAxis
                dataKey="name"
                type="category"
                width={120}
                tickLine={false}
                axisLine={false}
                fontSize={11}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                {chartData.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Bar>
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
};

/* ─────────────────────────── RECENT SALES ─────────────────────────── */

const RecentSalesCard = ({
  vendas,
  loading,
}: {
  vendas: any[];
  loading?: boolean;
}) => {
  const vendasRecentes = useMemo(() => {
    return [...(vendas || [])]
      .sort(
        (a, b) =>
          new Date(b.date_venda || b.created_at).getTime() -
          new Date(a.date_venda || a.created_at).getTime()
      )
      .slice(0, 5);
  }, [vendas]);

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <ShoppingCart className="size-4 text-muted-foreground" />
          Últimas Vendas
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : vendasRecentes.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <ShoppingCart className="size-10 mx-auto mb-3 opacity-20" />
            <p className="text-sm">Nenhuma venda recente</p>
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
              {vendasRecentes.map((venda, index) => (
                <TableRow key={venda.id || index}>
                  <TableCell className="font-medium truncate max-w-[120px]">
                    {venda.name_product}
                  </TableCell>
                  <TableCell className="text-center">{venda.quantity}</TableCell>
                  <TableCell className="text-right font-medium tabular-nums">
                    {money((venda.price || 0) * (venda.quantity || 1))}
                  </TableCell>
                  <TableCell className="hidden sm:table-cell text-muted-foreground">
                    {venda.date_venda
                      ? format(new Date(venda.date_venda), "dd/MM/yyyy")
                      : "—"}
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

/* ─────────────────────────── RECENT DÍVIDAS ─────────────────────────── */

const RecentDividasCard = ({
  dividas,
  loading,
  role,
}: {
  dividas: any[];
  loading?: boolean;
  role?: UserRole;
}) => {
  if (role === "OPERADOR") return null;

  const getStatusBadge = (status: string) => {
    if (status === "PAGAS") {
      return (
        <Badge variant="secondary" className="gap-1">
          <CheckCircle2 className="size-3" />
          Pago
        </Badge>
      );
    }
    if (status === "NAO_PAGAS") {
      return (
        <Badge variant="destructive" className="gap-1">
          <AlertCircle className="size-3" />
          Não Pago
        </Badge>
      );
    }
    return (
      <Badge variant="outline" className="gap-1">
        <AlertCircle className="size-3" />
        Pendente
      </Badge>
    );
  };

  const dividasRecentes = useMemo(() => {
    return [...(dividas || [])]
      .sort(
        (a, b) =>
          new Date(b.date || b.created_at).getTime() -
          new Date(a.date || a.created_at).getTime()
      )
      .slice(0, 5);
  }, [dividas]);

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <ReceiptText className="size-4 text-muted-foreground" />
          Dívidas Recentes
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : dividasRecentes.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <ReceiptText className="size-10 mx-auto mb-3 opacity-20" />
            <p className="text-sm">Nenhuma dívida recente</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Cliente</TableHead>
                <TableHead className="text-right">Valor</TableHead>
                <TableHead className="hidden sm:table-cell">Status</TableHead>
                <TableHead className="hidden md:table-cell">Data</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {dividasRecentes.map((divida) => (
                <TableRow key={divida.id_divida || divida.id}>
                  <TableCell className="font-medium truncate max-w-[120px]">
                    {divida.clients?.name || "—"}
                  </TableCell>
                  <TableCell className="text-right font-medium tabular-nums">
                    {money(divida.price || 0)}
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    {getStatusBadge(divida.approval)}
                  </TableCell>
                  <TableCell className="text-muted-foreground hidden md:table-cell">
                    {divida.date
                      ? format(new Date(divida.date), "dd/MM/yyyy")
                      : "—"}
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

/* ─────────────────────────── LOW STOCK ─────────────────────────── */

const LowStockCard = ({
  products,
  loading,
}: {
  products: any[];
  loading?: boolean;
}) => {
  const productsArray = Array.isArray(products) ? products : [];

  const lowStockProducts = useMemo(
    () =>
      productsArray.filter((p) => {
        const qty = Number(p.quantity);
        const min = Number(p.stock_minimo ?? 5);
        return qty > 0 && qty <= min;
      }),
    [productsArray]
  );
  const outOfStockProducts = useMemo(
    () => productsArray.filter((p) => Number(p.quantity) === 0),
    [productsArray]
  );

  const hasAlerts = lowStockProducts.length > 0 || outOfStockProducts.length > 0;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <AlertCircle className="size-4 text-muted-foreground" />
          Alertas de Estoque
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {loading ? (
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-8 w-full" />
            ))}
          </div>
        ) : !hasAlerts ? (
          <div className="text-center py-6 text-muted-foreground">
            <CheckCircle2 className="size-10 mx-auto mb-2 text-emerald-500 opacity-70" />
            <p className="text-sm">Stock em níveis normais</p>
          </div>
        ) : (
          <>
            {lowStockProducts.length > 0 && (
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2">
                  Estoque Baixo
                </p>
                {lowStockProducts.slice(0, 3).map((product) => (
                  <div
                    key={product.id_product}
                    className="flex justify-between items-center py-2 border-b border-border last:border-0"
                  >
                    <span className="text-sm truncate max-w-[140px]">
                      {product.name_product}
                    </span>
                    <Badge variant="secondary">{product.quantity} un.</Badge>
                  </div>
                ))}
              </div>
            )}
            {outOfStockProducts.length > 0 && (
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2">
                  Produtos Esgotados
                </p>
                {outOfStockProducts.slice(0, 3).map((product) => (
                  <div
                    key={product.id_product}
                    className="flex justify-between items-center py-2 border-b border-border last:border-0"
                  >
                    <span className="text-sm truncate max-w-[140px]">
                      {product.name_product}
                    </span>
                    <Badge variant="destructive">Esgotado</Badge>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
};

/* ─────────────────────────── PRODUCTION TODAY ─────────────────────────── */

const ProductionCard = ({
  producoes,
  loading,
}: {
  producoes: any[];
  loading?: boolean;
}) => {
  const navigate = useNavigate();

  const todayProducoes = useMemo(() => {
    if (!producoes) return [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return producoes.filter((p: any) => {
      const prodDate = new Date(p.data_producao);
      prodDate.setHours(0, 0, 0, 0);
      return prodDate.getTime() === today.getTime();
    });
  }, [producoes]);

  const totalLitros = todayProducoes.reduce(
    (sum: number, p: any) => sum + (p.quantidade || 0),
    0
  );

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <Factory className="size-4 text-muted-foreground" />
            Produção de Hoje
          </CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/home/producao")}
          >
            Ver todas
            <ArrowRight className="size-3.5 ml-1" />
          </Button>
        </div>
        {totalLitros > 0 && (
          <CardDescription className="text-xs">
            Total: <strong>{totalLitros.toLocaleString()} L</strong> produzidos hoje
          </CardDescription>
        )}
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[220px] pr-2">
          {loading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : todayProducoes.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Factory className="size-10 mx-auto mb-3 opacity-20" />
              <p className="text-sm">Nenhuma produção hoje</p>
            </div>
          ) : (
            <div className="space-y-1">
              {todayProducoes.map((prod: any) => (
                <div
                  key={prod.id}
                  className="flex items-center justify-between p-2 rounded-lg hover:bg-accent transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="size-8 rounded-lg bg-muted flex items-center justify-center shrink-0">
                      <Beaker className="size-3.5 text-muted-foreground" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">
                        {prod.produto?.name_product || "Produto"}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {prod.responsavel?.name || "Sistema"} ·{" "}
                        {format(new Date(prod.data_producao), "HH:mm")}
                      </p>
                    </div>
                  </div>
                  <Badge variant="secondary" className="shrink-0 ml-2">
                    {prod.quantidade} L
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
};

/* ─────────────────────────── RAW MATERIALS ─────────────────────────── */

const RawMaterialsCard = ({
  materias,
  loading,
}: {
  materias: any[];
  loading?: boolean;
}) => {
  const navigate = useNavigate();

  const lowStockMaterias = useMemo(() => {
    if (!materias) return [];
    return materias.filter(
      (m: any) => m.quantidade_atual <= m.quantidade_minima
    );
  }, [materias]);

  const getStockVariant = (atual: number, minimo: number) => {
    if (atual === 0) return { label: "Esgotado", variant: "destructive" as const };
    if (atual <= minimo) return { label: "Baixo", variant: "secondary" as const };
    return { label: "Normal", variant: "outline" as const };
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <Package className="size-4 text-muted-foreground" />
            Matérias-Primas
          </CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/home/materias-primas")}
          >
            Ver todas
            <ArrowRight className="size-3.5 ml-1" />
          </Button>
        </div>
        {lowStockMaterias.length > 0 && (
          <CardDescription className="text-xs">
            {lowStockMaterias.length} matérias-primas com estoque baixo
          </CardDescription>
        )}
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[220px] pr-2">
          {loading ? (
            <div className="space-y-2">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : materias?.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Package className="size-10 mx-auto mb-3 opacity-20" />
              <p className="text-sm">Nenhuma matéria-prima cadastrada</p>
            </div>
          ) : (
            <div className="space-y-1">
              {materias?.slice(0, 8).map((materia: any) => {
                const status = getStockVariant(
                  materia.quantidade_atual || 0,
                  materia.quantidade_minima || 10
                );
                return (
                  <div
                    key={materia.id}
                    className="flex items-center justify-between p-2 rounded-lg hover:bg-accent transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="size-8 rounded-lg bg-muted flex items-center justify-center shrink-0">
                        <FlaskConical className="size-3.5 text-muted-foreground" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">
                          {materia.nome}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {materia.categoria || "Sem categoria"}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 ml-2">
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {materia.quantidade_atual || 0} {materia.unidade || "KG"}
                      </span>
                      <Badge variant={status.variant}>{status.label}</Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
};

/* ─────────────────────────── DASHBOARD ─────────────────────────── */

export const Dashboard = () => {
  const { user } = useAuthStore();
  const [timeRange, setTimeRange] = useState("month");
  const [refreshing, setRefreshing] = useState(false);
  const [activities, setActivities] = useState<any[]>([]);
  const userRole = (user?.role as UserRole) || "OPERADOR";

  const { data: producoes, isLoading: producoesLoading } = useQuery({
    queryKey: ["producoes"],
    queryFn: async () => {
      const response = await api.get("/producao/getAll");
      return response.data?.producoes || [];
    },
    enabled: userRole !== "OPERADOR",
  });

  const { data: materiasPrimas, isLoading: materiasLoading } = useQuery({
    queryKey: ["materias-primas"],
    queryFn: async () => {
      const response = await api.get("/materias-primas/getAll");
      return response.data?.materias || [];
    },
    enabled: userRole !== "OPERADOR",
  });

  const { data: clients, isLoading: clientsLoading } = useQuery({
    queryKey: ["clients"],
    queryFn: async () => (await clientRoutes.getAll()) || [],
    enabled: userRole !== "OPERADOR",
  });

  const { data: dividas, isLoading: dividasLoading } = useQuery({
    queryKey: ["dividas"],
    queryFn: async () => (await dividaRoutes.getAll())?.dividas || [],
    enabled: userRole !== "OPERADOR",
  });

  const { data: users, isLoading: usersLoading } = useQuery({
    queryKey: ["users"],
    queryFn: async () => (await userRoutes.getAllUser()) || [],
    enabled: userRole === "ADMINISTRADOR",
  });

  const { data: productsEstoque, isLoading: productsEstoqueLoading } = useQuery({
    queryKey: ["estoque"],
    queryFn: async () => (await estoqueRoutes.getAll()) || [],
    enabled: userRole !== "OPERADOR",
  });

  const { data: products, isLoading: productsLoading } = useQuery({
    queryKey: ["products"],
    queryFn: async () => (await productRoutes.getAll()) || [],
    enabled: userRole !== "OPERADOR",
  });

  const { data: vendas, isLoading: vendasLoading } = useQuery({
    queryKey: ["vendas"],
    queryFn: async () => {
      const response = await vendaRoutes.getAll();
      if (Array.isArray(response)) return response;
      if (response && typeof response === "object") {
        if (Array.isArray(response.data)) return response.data;
        if (Array.isArray(response.vendas)) return response.vendas;
      }
      return [];
    },
  });

  // Filtro por período (aplicado onde faz sentido)
  const rangeStart = useMemo(() => getRangeStart(timeRange), [timeRange]);

  const filteredVendas = useMemo(() => {
    if (!rangeStart || !vendas) return vendas || [];
    return vendas.filter((v: any) => {
      const d = new Date(v.date_venda || v.created_at);
      return !isNaN(d.getTime()) && d >= rangeStart;
    });
  }, [vendas, rangeStart]);

  const filteredProducoes = useMemo(() => {
    if (!rangeStart || !producoes) return producoes || [];
    return producoes.filter((p: any) => {
      const d = new Date(p.data_producao);
      return !isNaN(d.getTime()) && d >= rangeStart;
    });
  }, [producoes, rangeStart]);

  const stats = useMemo(() => {
    const totalClients = clients?.length || 0;
    const totalDividas = dividas?.length || 0;
    const totalUsers = users?.length || 0;
    const totalSales = filteredVendas.length || 0;

    const totalSalesValue = filteredVendas.reduce(
      (acc: number, venda: any) =>
        acc + (venda.price || 0) * (venda.quantity || 1),
      0
    );

    const paidDividas = dividas?.filter((d: any) => d.approval === "PAGAS") || [];
    const unpaidDividas =
      dividas?.filter((d: any) => d.approval === "NAO_PAGAS") || [];

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayProducoes =
      producoes?.filter((p: any) => {
        const prodDate = new Date(p.data_producao);
        prodDate.setHours(0, 0, 0, 0);
        return prodDate.getTime() === today.getTime();
      }) || [];

    const totalLitrosHoje = todayProducoes.reduce(
      (sum: number, p: any) => sum + (p.quantidade || 0),
      0
    );

    return {
      totalClients,
      totalDividas,
      totalUsers,
      totalSales,
      totalSalesValue,
      paidDividas: paidDividas.length,
      unpaidDividas: unpaidDividas.length,
      totalProducoes: filteredProducoes.length || 0,
      totalLitrosHoje,
      totalMateriasPrimas: materiasPrimas?.length || 0,
    };
  }, [clients, dividas, users, filteredVendas, producoes, materiasPrimas, filteredProducoes]);

  // Atividades recentes — timestamps REAIS
  useEffect(() => {
    const newActivities: any[] = [];

    if (userRole === "OPERADOR" && vendas?.length > 0) {
      vendas.slice(-5).forEach((venda: any) => {
        newActivities.push({
          id: `venda-${venda.id}`,
          tipo: "venda",
          descricao: `Venda: ${venda.quantity}x ${venda.name_product}`,
          usuario: user?.name || "Sistema",
          timestamp: format(
            new Date(venda.date_venda || venda.created_at || new Date()),
            "HH:mm"
          ),
          _rawDate: new Date(venda.date_venda || venda.created_at || new Date()),
        });
      });
    }

    if (userRole !== "OPERADOR") {
      if (clients?.length > 0) {
        clients.slice(-3).forEach((client: any) => {
          const d = new Date(client.created_at || new Date());
          newActivities.push({
            id: `cliente-${client.id_client || client.id}`,
            tipo: "cliente",
            descricao: `Novo cliente: ${client.name}`,
            usuario: "Sistema",
            timestamp: format(d, "HH:mm"),
            _rawDate: d,
          });
        });
      }

      if (dividas && dividas.length > 0) {
        dividas.slice(-3).forEach((divida: any) => {
          const d = new Date(divida.date || divida.created_at || new Date());
          newActivities.push({
            id: `divida-${divida.id_divida || divida.id}`,
            tipo: divida.approval === "PAGAS" ? "pagamento" : "divida",
            descricao:
              divida.approval === "PAGAS"
                ? `Pagamento de ${divida.clients?.name || "cliente"}`
                : `Dívida de ${divida.clients?.name || "cliente"}`,
            usuario: "Sistema",
            timestamp: format(d, "HH:mm"),
            _rawDate: d,
          });
        });
      }

      if (producoes && producoes.length > 0) {
        producoes.slice(-3).forEach((prod: any) => {
          const d = new Date(prod.data_producao || new Date());
          newActivities.push({
            id: `producao-${prod.id}`,
            tipo: "producao",
            descricao: `Produção: ${prod.quantidade}L de ${
              prod.produto?.name_product || "bebida"
            }`,
            usuario: prod.responsavel?.name || "Sistema",
            timestamp: format(d, "HH:mm"),
            _rawDate: d,
          });
        });
      }
    }

    setActivities(
      newActivities.sort((a, b) => b._rawDate.getTime() - a._rawDate.getTime())
    );
  }, [clients, dividas, vendas, producoes, userRole, user]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        clientRoutes.getAll(),
        dividaRoutes.getAll(),
        userRoutes.getAllUser(),
        productRoutes.getAll(),
        vendaRoutes.getAll(),
      ]);
      toast.success("Dados atualizados com sucesso!");
    } catch {
      toast.error("Erro ao atualizar dados");
    } finally {
      setTimeout(() => setRefreshing(false), 500);
    }
  };

  const distributionData = useMemo(
    () => [
      { name: "Com dívidas", value: stats.unpaidDividas },
      {
        name: "Sem dívidas",
        value: Math.max(0, stats.totalClients - stats.unpaidDividas),
      },
    ],
    [stats.unpaidDividas, stats.totalClients]
  );

  const statusData = useMemo(
    () => [
      { name: "Pagas", value: stats.paidDividas },
      { name: "Não Pagas", value: stats.unpaidDividas },
    ],
    [stats.paidDividas, stats.unpaidDividas]
  );

  return (
    <div className="min-h-screen bg-background p-3 md:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
            Dashboard
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {format(new Date(), "EEEE, d 'de' MMMM 'de' yyyy", { locale: ptBR })}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-[140px] h-9">
              <SelectValue placeholder="Período" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">Esta semana</SelectItem>
              <SelectItem value="month">Este mês</SelectItem>
              <SelectItem value="quarter">Este trimestre</SelectItem>
              <SelectItem value="year">Este ano</SelectItem>
            </SelectContent>
          </Select>

          <Button
            variant="outline"
            size="icon"
            className="size-9"
            onClick={handleRefresh}
            disabled={refreshing}
          >
            <RefreshCw className={`size-4 ${refreshing ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </div>

      {/* ─── COMERCIAL ─── */}
      <SectionHeader title="Comercial" />
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
        {userRole !== "OPERADOR" && (
          <>
            <StatCard
              title="Dívidas"
              value={stats.totalDividas}
              icon={<DollarSign className="size-5" />}
              color="red"
              loading={dividasLoading}
            />
            <StatCard
              title="Valor Vendido"
              value={money(stats.totalSalesValue)}
              icon={<Wallet className="size-5" />}
              color="green"
              loading={vendasLoading}
            />
          </>
        )}

        <StatCard
          title={userRole === "OPERADOR" ? "Minhas Vendas" : "Vendas"}
          value={stats.totalSales}
          icon={<ShoppingCart className="size-5" />}
          color="green"
          loading={vendasLoading}
        />

        {userRole === "ADMINISTRADOR" && (
          <StatCard
            title="Funcionários"
            value={stats.totalUsers}
            icon={<Users className="size-5" />}
            color="violet"
            loading={usersLoading}
          />
        )}
      </div>

      {/* ─── PRODUÇÃO ─── */}
      {userRole !== "OPERADOR" && (
        <>
          <SectionHeader title="Produção" />
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
            <StatCard
              title="Produções Hoje"
              value={`${stats.totalLitrosHoje.toLocaleString()} L`}
              icon={<Factory className="size-5" />}
              color="blue"
              loading={producoesLoading}
            />
            <StatCard
              title="Total Produções"
              value={stats.totalProducoes}
              icon={<Beaker className="size-5" />}
              color="blue"
              loading={producoesLoading}
            />
            <StatCard
              title="Matérias-Primas"
              value={stats.totalMateriasPrimas}
              icon={<Package className="size-5" />}
              color="orange"
              loading={materiasLoading}
            />
            <StatCard
              title="Produtos em Estoque"
              value={productsEstoque?.length || 0}
              icon={<ShoppingCart className="size-5" />}
              color="orange"
              loading={productsEstoqueLoading}
            />
          </div>
        </>
      )}

      {/* Produção + Matérias */}
      {userRole !== "OPERADOR" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
          <ProductionCard producoes={producoes || []} loading={producoesLoading} />
          <RawMaterialsCard
            materias={materiasPrimas || []}
            loading={materiasLoading}
          />
        </div>
      )}

      {/* Charts linha 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        <SalesChart vendas={vendas || []} loading={vendasLoading} />
        {userRole !== "OPERADOR" && (
          <ProductionChart
            producoes={producoes || []}
            loading={producoesLoading}
          />
        )}
      </div>

      {/* Status dívidas + Top produtos */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
        <div className="lg:col-span-1">
          {userRole !== "OPERADOR" && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <PieChart className="size-4 text-muted-foreground" />
                  Status das Dívidas
                </CardTitle>
                <CardDescription className="text-xs">
                  {stats.totalDividas} dívidas no total
                </CardDescription>
              </CardHeader>
              <CardContent>
                {dividasLoading ? (
                  <Skeleton className="h-[180px] w-full" />
                ) : (
                  <div className="space-y-4">
                    <DonutChart data={statusData} title="Status das Dívidas" />
                    <div className="grid grid-cols-2 gap-2">
                      <div className="text-center p-2 bg-muted rounded-lg">
                        <p className="text-lg font-semibold text-emerald-600 tabular-nums">
                          {stats.paidDividas}
                        </p>
                        <p className="text-xs text-muted-foreground">Pagas</p>
                      </div>
                      <div className="text-center p-2 bg-muted rounded-lg">
                        <p className="text-lg font-semibold text-red-600 tabular-nums">
                          {stats.unpaidDividas}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Não Pagas
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        <div className="lg:col-span-2">
          <TopProductsChart vendas={vendas || []} loading={vendasLoading} />
        </div>
      </div>

      {/* Atividades + Distribuição */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        <RecentActivityCard
          activities={activities}
          loading={clientsLoading || dividasLoading || vendasLoading || producoesLoading}
          role={userRole}
        />

        {userRole !== "OPERADOR" && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <BarChart3 className="size-4 text-muted-foreground" />
                Distribuição de Clientes
              </CardTitle>
            </CardHeader>
            <CardContent>
              {clientsLoading ? (
                <Skeleton className="h-[200px] w-full" />
              ) : (
                <DonutChart
                  data={distributionData}
                  title="Distribuição de Clientes"
                />
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Dívidas + Vendas recentes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        {userRole !== "OPERADOR" ? (
          <RecentDividasCard
            dividas={dividas || []}
            loading={dividasLoading}
            role={userRole}
          />
        ) : (
          <RecentSalesCard vendas={vendas || []} loading={vendasLoading} />
        )}

        {userRole !== "OPERADOR" && (
          <RecentSalesCard vendas={vendas || []} loading={vendasLoading} />
        )}
      </div>

      {/* Bottom metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4">
        {userRole !== "OPERADOR" && (
          <LowStockCard products={products} loading={productsLoading} />
        )}

        {userRole !== "OPERADOR" && (
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <div className="size-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
                  <Target className="size-4 text-muted-foreground" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">
                    Taxa de pagamento
                  </p>
                  <p className="text-lg font-semibold tabular-nums">
                    {stats.totalDividas > 0
                      ? Math.round(
                          (stats.paidDividas / stats.totalDividas) * 100
                        )
                      : 0}
                    %
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
                <TrendingUp className="size-4 text-muted-foreground" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">Ticket médio</p>
                <p className="text-lg font-semibold truncate tabular-nums">
                  {stats.totalSales > 0
                    ? money(stats.totalSalesValue / stats.totalSales)
                    : money(0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
                <Clock className="size-4 text-muted-foreground" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">
                  Última atualização
                </p>
                <p className="text-lg font-semibold">
                  {format(new Date(), "HH:mm")}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;