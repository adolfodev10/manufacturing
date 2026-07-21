import { useState, useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, PieChart as RePieChart,
  Pie, Cell, Legend
} from 'recharts';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import {
  Activity,
  Award,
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
  TrendingUp as TrendingUpIcon,
  Factory,
  Package,
  FlaskConical,
  Beaker,
  ArrowRight,
} from "lucide-react";
import { productRoutes } from "@/modules/services/api/product";
import { api } from "@/modules/services/api/axios";
import { useNavigate } from "react-router-dom";

type UserRole = "ADMINISTRADOR" | "OPERADOR" | "GERENTE";

// ============================================================
// COMPONENTES REUTILIZÁVEIS
// ============================================================

// --- Gráfico de Pizza com Recharts ---
const DonutChart = ({ data, title }: { data: { name: string; value: number }[]; title: string }) => {
  const COLORS = ['#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#ec4899'];

  if (data.every(d => d.value === 0)) {
    return (
      <div className="text-center py-6 text-gray-400">
        <PieChart className="w-10 h-10 mx-auto mb-2 opacity-30" />
        <p className="text-sm">Sem dados para {title.toLowerCase()}</p>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={200}>
      <RePieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={50}
          outerRadius={80}
          paddingAngle={2}
          dataKey="value"
        >
          {data.map((_, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip formatter={(value: number) => value.toLocaleString()} />
        <Legend />
      </RePieChart>
    </ResponsiveContainer>
  );
};

// --- Card de Estatística ---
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
    violet: "from-violet-500 to-purple-500",
    blue: "from-blue-500 to-cyan-500",
    green: "from-green-500 to-emerald-500",
    red: "from-red-500 to-rose-500",
    orange: "from-orange-500 to-amber-500",
  };

  return (
    <Card className="overflow-hidden border-0 shadow-lg bg-white dark:bg-gray-900 hover:shadow-xl transition-shadow">
      <CardContent className="p-4 md:p-5">
        {loading ? (
          <div className="space-y-2">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-8 w-28" />
          </div>
        ) : (
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <p className="text-xs md:text-sm font-medium text-gray-600 dark:text-gray-400 truncate">
                {title}
              </p>
              <h3 className="text-xl md:text-2xl lg:text-3xl font-bold mt-1 bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent truncate">
                {typeof value === "number" ? value.toLocaleString() : value}
              </h3>
              {trend && trendValue && (
                <div className="flex items-center gap-1 mt-1">
                  {trend === "up" ? (
                    <TrendingUp className="w-3 h-3 text-green-500" />
                  ) : (
                    <TrendingDown className="w-3 h-3 text-red-500" />
                  )}
                  <span
                    className={`text-xs font-medium ${trend === "up" ? "text-green-600" : "text-red-600"}`}
                  >
                    {trendValue}
                  </span>
                </div>
              )}
            </div>
            <div
              className={`p-2 md:p-3 rounded-xl bg-gradient-to-br ${colorClasses[color]} text-white shadow-lg flex-shrink-0`}
            >
              {icon}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

// --- Card de Atividades Recentes ---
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
      cliente: <UserPlus className="w-4 h-4 text-blue-500" />,
      divida: <DollarSign className="w-4 h-4 text-orange-500" />,
      usuario: <Users className="w-4 h-4 text-violet-500" />,
      pagamento: <CreditCard className="w-4 h-4 text-green-500" />,
      venda: <ShoppingCart className="w-4 h-4 text-emerald-500" />,
      producao: <Factory className="w-4 h-4 text-blue-500" />,
    };
    return icons[tipo] || <Activity className="w-4 h-4 text-gray-500" />;
  };

  const filteredActivities = useMemo(() => {
    if (role === "OPERADOR") {
      return activities.filter((a) => a.tipo === "venda" || a.tipo === "pagamento");
    }
    return activities;
  }, [activities, role]);

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="pb-2">
        <CardTitle className="text-base md:text-lg flex items-center gap-2">
          <Activity className="w-4 h-4 md:w-5 md:h-5 text-violet-500" />
          Atividades Recentes
        </CardTitle>
        {role === "OPERADOR" && (
          <CardDescription className="text-xs">Suas atividades de venda</CardDescription>
        )}
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[280px] pr-2">
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-3">
                  <Skeleton className="h-8 w-8 rounded-full" />
                  <div className="space-y-1 flex-1">
                    <Skeleton className="h-3 w-3/4" />
                    <Skeleton className="h-2 w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredActivities.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Activity className="w-10 h-10 md:w-12 md:h-12 mx-auto mb-3 opacity-20" />
              <p className="text-sm">Nenhuma atividade recente</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredActivities.slice(0, 8).map((activity, index) => (
                <div
                  key={index}
                  className="flex items-start gap-3 group hover:bg-gray-50 dark:hover:bg-gray-800 p-2 rounded-lg transition-colors"
                >
                  <div className="p-2 rounded-full bg-gray-100 dark:bg-gray-800 group-hover:bg-white dark:group-hover:bg-gray-700 transition-colors flex-shrink-0">
                    {getActivityIcon(activity.tipo)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{activity.descricao}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-gray-500 truncate">{activity.usuario}</span>
                      <span className="text-xs text-gray-300">•</span>
                      <span className="text-xs text-gray-500 flex-shrink-0">{activity.timestamp}</span>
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


// --- Gráfico de Vendas (Linha) ---
const SalesChart = ({ vendas, loading }: { vendas: any[]; loading?: boolean }) => {
  const chartData = useMemo(() => {
    if (!vendas?.length) return [];

    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - i);
      return date.toISOString().split('T')[0];
    }).reverse();

    return last7Days.map(date => {
      const dayVendas = vendas.filter(v => {
        const vDate = (v.date_venda || v.created_at)?.toString().split('T')[0];
        return vDate === date;
      });

      const total = dayVendas.reduce((sum: number, v: any) =>
        sum + (parseFloat(v.price) || 0) * (parseFloat(v.quantity) || 1), 0
      );

      return {
        data: format(new Date(date), 'dd/MM'),
        valor: total,
        vendas: dayVendas.length,
      };
    });
  }, [vendas]);

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="pb-2">
        <CardTitle className="text-base md:text-lg flex items-center gap-2">
          <TrendingUpIcon className="w-4 h-4 md:w-5 md:h-5 text-green-500" />
          Vendas - Últimos 7 Dias
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-[250px] w-full" />
        ) : chartData.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <BarChart3 className="w-10 h-10 mx-auto mb-2 opacity-30" />
            <p className="text-sm">Sem dados de vendas</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="data" fontSize={12} />
              <YAxis fontSize={12} />
              <Tooltip
                formatter={(value: number) =>
                  new Intl.NumberFormat("pt-AO", {
                    style: "currency",
                    currency: "AOA",
                    maximumFractionDigits: 0,
                  }).format(value)
                }
              />
              <Line
                type="monotone"
                dataKey="valor"
                stroke="#10b981"
                strokeWidth={3}
                dot={{ fill: '#10b981', strokeWidth: 2 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
};

// --- Gráfico de Produção (Barras) ---
const ProductionChart = ({ producoes, loading }: { producoes: any[]; loading?: boolean }) => {
  const chartData = useMemo(() => {
    if (!producoes?.length) return [];

    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - i);
      return date.toISOString().split('T')[0];
    }).reverse();

    return last7Days.map(date => {
      const dayProducoes = producoes.filter(p => {
        const pDate = p.data_producao?.toString().split('T')[0];
        return pDate === date;
      });

      return {
        data: format(new Date(date), 'dd/MM'),
        litros: dayProducoes.reduce((sum: number, p: any) => sum + (p.quantidade || 0), 0),
      };
    });
  }, [producoes]);

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="pb-2">
        <CardTitle className="text-base md:text-lg flex items-center gap-2">
          <Factory className="w-4 h-4 md:w-5 md:h-5 text-blue-500" />
          Produção - Últimos 7 Dias
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-[250px] w-full" />
        ) : chartData.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Factory className="w-10 h-10 mx-auto mb-2 opacity-30" />
            <p className="text-sm">Sem dados de produção</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="data" fontSize={12} />
              <YAxis fontSize={12} />
              <Tooltip formatter={(value: number) => `${value.toLocaleString()} L`} />
              <Bar dataKey="litros" fill="#3b82f6" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
};

// --- Gráfico de Produtos Mais Vendidos ---
const TopProductsChart = ({ vendas, loading }: { vendas: any[]; loading?: boolean }) => {
  const COLORS = ['#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#3b82f6'];

  const chartData = useMemo(() => {
    if (!vendas?.length) return [];

    const productMap: Record<string, number> = {};
    vendas.forEach(v => {
      const name = v.name_product || 'Desconhecido';
      productMap[name] = (productMap[name] || 0) + (parseFloat(v.quantity) || 0);
    });

    return Object.entries(productMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  }, [vendas]);

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="pb-2">
        <CardTitle className="text-base md:text-lg flex items-center gap-2">
          <ShoppingCart className="w-4 h-4 md:w-5 md:h-5 text-violet-500" />
          Top 5 Produtos Vendidos
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-[250px] w-full" />
        ) : chartData.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Package className="w-10 h-10 mx-auto mb-2 opacity-30" />
            <p className="text-sm">Sem dados de vendas</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={chartData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis type="number" fontSize={12} />
              <YAxis dataKey="name" type="category" width={100} fontSize={11} />
              <Tooltip />
              <Bar dataKey="value" radius={[0, 8, 8, 0]}>
                {chartData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
};
// --- Card de Vendas Recentes ---
const RecentSalesCard = ({ vendas, loading }: { vendas: any[]; loading?: boolean }) => {
  const vendasRecentes = useMemo(() => {
    const sorted = [...(vendas || [])].sort(
      (a, b) => new Date(b.date_venda || b.created_at).getTime() - new Date(a.date_venda || a.created_at).getTime()
    );
    return sorted.slice(0, 5);
  }, [vendas]);

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="pb-2">
        <CardTitle className="text-base md:text-lg flex items-center gap-2">
          <ShoppingCart className="w-4 h-4 md:w-5 md:h-5 text-emerald-500" />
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
          <div className="text-center py-8 text-gray-500">
            <ShoppingCart className="w-10 h-10 md:w-12 md:h-12 mx-auto mb-3 opacity-20" />
            <p className="text-sm">Nenhuma venda recente</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-xs">Produto</TableHead>
                  <TableHead className="text-xs text-center">Qtd</TableHead>
                  <TableHead className="text-xs text-right">Valor</TableHead>
                  <TableHead className="text-xs hidden sm:table-cell">Data</TableHead>
                  <TableHead className="text-xs hidden md:table-cell">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {vendasRecentes.map((venda, index) => (
                  <TableRow key={venda.id || index} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                    <TableCell className="text-sm font-medium truncate max-w-[100px]">
                      {venda.name_product}
                    </TableCell>
                    <TableCell className="text-sm text-center">{venda.quantity}</TableCell>
                    <TableCell className="text-sm text-right font-medium">
                      {new Intl.NumberFormat("pt-AO", {
                        style: "currency",
                        currency: "AOA",
                        maximumFractionDigits: 0,
                      }).format((venda.price || 0) * (venda.quantity || 1))}
                    </TableCell>
                    <TableCell className="text-sm text-gray-500 hidden sm:table-cell">
                      {venda.date_venda
                        ? format(new Date(venda.date_venda), "dd/MM/yyyy")
                        : "N/A"}
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <Badge className="bg-green-100 text-green-800 border-0 text-xs">
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                        Concluída
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

// --- Card de Dívidas Recentes ---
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
    const config: Record<string, { label: string; className: string }> = {
      PAGAS: { label: "Pago", className: "bg-green-100 text-green-800" },
      NAO_PAGAS: { label: "Não Pago", className: "bg-red-100 text-red-800" },
    };
    const { label, className } = config[status] || {
      label: "Pendente",
      className: "bg-yellow-100 text-yellow-800",
    };
    return (
      <Badge className={`${className} border-0 text-xs`}>
        {status === "PAGAS" ? (
          <CheckCircle2 className="w-3 h-3 mr-1" />
        ) : (
          <AlertCircle className="w-3 h-3 mr-1" />
        )}
        {label}
      </Badge>
    );
  };

  const dividasRecentes = useMemo(() => {
    const sorted = [...(dividas || [])].sort(
      (a, b) => new Date(b.date || b.created_at).getTime() - new Date(a.date || a.created_at).getTime()
    );
    return sorted.slice(0, 5);
  }, [dividas]);

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base md:text-lg flex items-center gap-2">
            <ReceiptText className="w-4 h-4 md:w-5 md:h-5 text-orange-500" />
            Dívidas Recentes
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : dividasRecentes.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <ReceiptText className="w-10 h-10 md:w-12 md:h-12 mx-auto mb-3 opacity-20" />
            <p className="text-sm">Nenhuma dívida recente</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-xs">Cliente</TableHead>
                  <TableHead className="text-xs text-right">Valor</TableHead>
                  <TableHead className="text-xs hidden sm:table-cell">Status</TableHead>
                  <TableHead className="text-xs hidden md:table-cell">Vencimento</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {dividasRecentes.map((divida) => (
                  <TableRow key={divida.id_divida || divida.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                    <TableCell className="text-sm font-medium truncate max-w-[100px]">
                      {divida.clients?.name || "N/A"}
                    </TableCell>
                    <TableCell className="text-sm text-right font-medium">
                      {new Intl.NumberFormat("pt-AO", {
                        style: "currency",
                        currency: "AOA",
                        maximumFractionDigits: 0,
                      }).format(divida.price || 0)}
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      {getStatusBadge(divida.approval)}
                    </TableCell>
                    <TableCell className="text-sm text-gray-500 hidden md:table-cell">
                      {divida.date
                        ? format(new Date(divida.date), "dd/MM/yyyy")
                        : "N/A"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

// --- Card de Estoque Baixo ---
const LowStockCard = ({ products, loading }: { products: any[]; loading?: boolean }) => {
  // ✅ Garantir que products é sempre um array
  const productsArray = Array.isArray(products) ? products : [];

  const lowStockProducts = useMemo(
    () => productsArray.filter((p) => Number(p.quantity) <= 5 && Number(p.quantity) > 0),
    [productsArray]
  );
  const outOfStockProducts = useMemo(
    () => productsArray.filter((p) => Number(p.quantity) === 0),
    [productsArray]
  );

  if (!loading && lowStockProducts.length === 0 && outOfStockProducts.length === 0) {
    return null;
  }

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="pb-2">
        <CardTitle className="text-base md:text-lg flex items-center gap-2">
          <AlertCircle className="w-4 h-4 md:w-5 md:h-5 text-orange-500" />
          Alertas de Estoque
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {lowStockProducts.length > 0 && (
            <div>
              <p className="text-xs md:text-sm font-medium text-orange-600 mb-2">
                ⚠️ Estoque Baixo (≤ 5)
              </p>
              {lowStockProducts.slice(0, 3).map((product) => (
                <div
                  key={product.id_product}
                  className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-gray-800"
                >
                  <span className="text-sm truncate max-w-[120px]">{product.name_product}</span>
                  <Badge variant="outline" className="bg-orange-50 text-orange-600 text-xs">
                    {product.quantity} un.
                  </Badge>
                </div>
              ))}
            </div>
          )}
          {outOfStockProducts.length > 0 && (
            <div>
              <p className="text-xs md:text-sm font-medium text-red-600 mb-2">
                🚫 Produtos Esgotados
              </p>
              {outOfStockProducts.slice(0, 3).map((product) => (
                <div
                  key={product.id_product}
                  className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-gray-800"
                >
                  <span className="text-sm truncate max-w-[120px]">{product.name_product}</span>
                  <Badge variant="outline" className="bg-red-50 text-red-600 text-xs">
                    Esgotado
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

// --- Card de Boas-Vindas ---
const WelcomeCard = ({ user, role }: { user: any; role: UserRole }) => {
  const getRoleMessage = () => {
    const messages: Record<UserRole, string> = {
      ADMINISTRADOR: "Você tem acesso total ao sistema. Gerencie usuários, clientes, vendas e produção.",
      GERENTE: "Gerencie clientes, vendas, produção e acompanhe o estoque da fábrica.",
      OPERADOR: "Registre vendas, emita faturas e acompanhe suas atividades diárias.",
    };
    return messages[role] || "Bem-vindo ao sistema.";
  };

  const getRoleIcon = () => {
    const icons: Record<UserRole, React.ReactNode> = {
      ADMINISTRADOR: <Award className="w-6 h-6 md:w-8 md:h-8" />,
      GERENTE: <Factory className="w-6 h-6 md:w-8 md:h-8" />,
      OPERADOR: <ShoppingCart className="w-6 h-6 md:w-8 md:h-8" />,
    };
    return icons[role] || <Activity className="w-6 h-6 md:w-8 md:h-8" />;
  };

  return (
    <Card className="border-0 shadow-lg bg-gradient-to-r from-violet-600 to-purple-600 text-white mb-6">
      <CardContent className="p-4 md:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h2 className="text-xl md:text-2xl font-bold truncate">
              Olá, {user?.name || "Usuário"}!
            </h2>
            <Badge className="bg-white/20 text-white border-0 text-xs md:text-sm mt-1 inline-block">
              {user?.email || "sem email"}
            </Badge>
            <p className="text-white/80 mt-1 text-sm md:text-base">{getRoleMessage()}</p>
          </div>
          <div className="p-3 md:p-4 bg-white/20 rounded-full flex-shrink-0 self-start sm:self-center">
            {getRoleIcon()}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

// --- Card de Produção ---
const ProductionCard = ({ producoes, loading }: { producoes: any[]; loading?: boolean }) => {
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

  const totalLitros = todayProducoes.reduce((sum: number, p: any) => sum + (p.quantidade || 0), 0);

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base md:text-lg flex items-center gap-2">
            <Factory className="w-4 h-4 md:w-5 md:h-5 text-blue-500" />
            Produção de Hoje
          </CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate("/home/producao")}
            className="text-xs h-8"
          >
            Ver todas
            <ArrowRight className="w-3 h-3 ml-1" />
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
            <div className="text-center py-8 text-gray-500">
              <Factory className="w-10 h-10 md:w-12 md:h-12 mx-auto mb-3 opacity-20" />
              <p className="text-sm">Nenhuma produção hoje</p>
              <Button
                variant="link"
                size="sm"
                onClick={() => navigate("/home/producao")}
                className="text-violet-600 mt-2"
              >
                Registrar produção
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              {todayProducoes.map((prod: any) => (
                <div
                  key={prod.id}
                  className="flex items-center justify-between py-2 px-2 border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-1.5 bg-blue-100 dark:bg-blue-900/40 rounded-lg flex-shrink-0">
                      <Beaker className="w-3.5 h-3.5 text-blue-600" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">
                        {prod.produto?.name_product || "Produto"}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {prod.responsavel?.name || "Sistema"} •{" "}
                        {format(new Date(prod.data_producao), "HH:mm")}
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline" className="bg-blue-50 text-blue-600 border-blue-200 text-xs flex-shrink-0 ml-2">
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

// --- Card de Matérias-Primas ---
const RawMaterialsCard = ({ materias, loading }: { materias: any[]; loading?: boolean }) => {
  const navigate = useNavigate();

  const lowStockMaterias = useMemo(() => {
    if (!materias) return [];
    return materias.filter(
      (m: any) => m.quantidade_atual <= m.quantidade_minima
    );
  }, [materias]);

  const getStockStatus = (atual: number, minimo: number) => {
    if (atual === 0) return { label: "Esgotado", className: "bg-red-100 text-red-700 border-red-200" };
    if (atual <= minimo) return { label: "Baixo", className: "bg-orange-100 text-orange-700 border-orange-200" };
    return { label: "Normal", className: "bg-green-100 text-green-700 border-green-200" };
  };

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base md:text-lg flex items-center gap-2">
            <Package className="w-4 h-4 md:w-5 md:h-5 text-amber-500" />
            Matérias-Primas
          </CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate("/home/materias-primas")}
            className="text-xs h-8"
          >
            Ver todas
            <ArrowRight className="w-3 h-3 ml-1" />
          </Button>
        </div>
        {lowStockMaterias.length > 0 && (
          <CardDescription className="text-xs text-orange-600">
            ⚠️ {lowStockMaterias.length} matérias-primas com estoque baixo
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
            <div className="text-center py-8 text-gray-500">
              <Package className="w-10 h-10 md:w-12 md:h-12 mx-auto mb-3 opacity-20" />
              <p className="text-sm">Nenhuma matéria-prima cadastrada</p>
            </div>
          ) : (
            <div className="space-y-1">
              {materias?.slice(0, 8).map((materia: any) => {
                const status = getStockStatus(
                  materia.quantidade_atual || 0,
                  materia.quantidade_minima || 10
                );
                return (
                  <div
                    key={materia.id}
                    className="flex items-center justify-between py-2 px-2 border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="p-1.5 bg-amber-100 dark:bg-amber-900/40 rounded-lg flex-shrink-0">
                        <FlaskConical className="w-3.5 h-3.5 text-amber-600" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{materia.nome}</p>
                        <p className="text-xs text-gray-500">
                          {materia.categoria || "Sem categoria"}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                      <span className="text-xs text-gray-500">
                        {materia.quantidade_atual || 0} {materia.unidade || "KG"}
                      </span>
                      <Badge className={`${status.className} text-[10px] border`}>
                        {status.label}
                      </Badge>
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

// ============================================================
// COMPONENTE PRINCIPAL
// ============================================================

export const Dashboard = () => {
  const { user } = useAuthStore();
  const [timeRange, setTimeRange] = useState("month");
  const [refreshing, setRefreshing] = useState(false);
  const [activities, setActivities] = useState<any[]>([]);
  const userRole = (user?.role as UserRole) || "OPERADOR";

  // Queries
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
    queryFn: async () => {
      const response = await clientRoutes.getAll();
      return response || [];
    },
    enabled: userRole !== "OPERADOR",
  });

  const { data: dividas, isLoading: dividasLoading } = useQuery({
    queryKey: ["dividas"],
    queryFn: async () => {
      const response = await dividaRoutes.getAll();
      return response?.dividas || [];
    },
    enabled: userRole !== "OPERADOR",
  });

  const { data: users, isLoading: usersLoading } = useQuery({
    queryKey: ["users"],
    queryFn: async () => {
      const response = await userRoutes.getAllUser();
      return response || [];
    },
    enabled: userRole === "ADMINISTRADOR",
  });

  const { data: products, isLoading: productsLoading } = useQuery({
    queryKey: ["products"],
    queryFn: async () => {
      const response = await productRoutes.getAll();
      return response || [];
    },
    enabled: userRole !== "OPERADOR",
  });

  const { data: vendas, isLoading: vendasLoading } = useQuery({
    queryKey: ["vendas"],
    queryFn: async () => {
      const response = await vendaRoutes.getAll();
      return response || [];
    },
  });

  // Memoized calculations
  const stats = useMemo(() => {
    const totalClients = clients?.length || 0;
    const totalDividas = dividas?.length || 0;
    const totalUsers = users?.length || 0;
    const totalSales = vendas?.length || 0;

    const totalSalesValue =
      vendas?.reduce((acc: number, venda: any) => acc + (venda.price || 0) * (venda.quantity || 1), 0) || 0;

    const paidDividas = dividas?.filter((d: any) => d.approval === "PAGAS") || [];
    const unpaidDividas = dividas?.filter((d: any) => d.approval === "NAO_PAGAS") || [];

    const paidValue = paidDividas.reduce((acc: number, d: any) => acc + (d.price || 0), 0);
    const unpaidValue = unpaidDividas.reduce((acc: number, d: any) => acc + (d.price || 0), 0);

    // Estatísticas de produção
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayProducoes = producoes?.filter((p: any) => {
      const prodDate = new Date(p.data_producao);
      prodDate.setHours(0, 0, 0, 0);
      return prodDate.getTime() === today.getTime();
    }) || [];

    const totalLitrosHoje = todayProducoes.reduce((sum: number, p: any) => sum + (p.quantidade || 0), 0);

    return {
      totalClients,
      totalDividas,
      totalUsers,
      totalSales,
      totalSalesValue,
      paidDividas: paidDividas.length,
      unpaidDividas: unpaidDividas.length,
      paidValue,
      unpaidValue,
      totalProducoes: producoes?.length || 0,
      totalLitrosHoje,
      totalMateriasPrimas: materiasPrimas?.length || 0,
    };
  }, [clients, dividas, users, vendas, producoes, materiasPrimas]);

  // Build activities
  useEffect(() => {
    const newActivities: any[] = [];

    if (userRole === "OPERADOR" && vendas?.length > 0) {
      const lastVendas = vendas.slice(-5);
      lastVendas.forEach((venda: any) => {
        newActivities.push({
          tipo: "venda",
          descricao: `Venda: ${venda.quantity}x ${venda.name_product}`,
          usuario: user?.name || "Sistema",
          timestamp: format(new Date(venda.date_venda || new Date()), "HH:mm"),
        });
      });
    }

    if (userRole !== "OPERADOR") {
      if (clients?.length > 0) {
        clients.slice(-3).forEach((client: any) => {
          newActivities.push({
            tipo: "cliente",
            descricao: `Novo cliente: ${client.name}`,
            usuario: "Sistema",
            timestamp: format(new Date(), "HH:mm"),
          });
        });
      }

      if (dividas && dividas.length > 0) {
        dividas.slice(-3).forEach((divida: any) => {
          newActivities.push({
            tipo: divida.approval === "PAGAS" ? "pagamento" : "divida",
            descricao:
              divida.approval === "PAGAS"
                ? `Pagamento de ${divida.clients?.name || "cliente"}`
                : `Dívida de ${divida.clients?.name || "cliente"}`,
            usuario: "Sistema",
            timestamp: format(new Date(divida.date || new Date()), "HH:mm"),
          });
        });
      }

      // Adicionar produções recentes às atividades
      if (producoes && producoes.length > 0) {
        producoes.slice(-3).forEach((prod: any) => {
          newActivities.push({
            tipo: "producao",
            descricao: `Produção: ${prod.quantidade}L de ${prod.produto?.name_product || "bebida"}`,
            usuario: prod.responsavel?.name || "Sistema",
            timestamp: format(new Date(prod.data_producao), "HH:mm"),
          });
        });
      }
    }

    setActivities(
      newActivities.sort((a, b) => b.timestamp.localeCompare(a.timestamp))
    );
  }, [clients, dividas, vendas, producoes, userRole, user]);

  // Refresh handler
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

  const isLoading =
    clientsLoading || dividasLoading || usersLoading || productsLoading || vendasLoading;

  // Distribution data
  const distributionData = [
    { name: "Com dívidas", value: stats.unpaidDividas },
    { name: "Sem dívidas", value: Math.max(0, stats.totalClients - stats.unpaidDividas) },
  ];

  const statusData = [
    { name: "Pagas", value: stats.paidDividas },
    { name: "Não Pagas", value: stats.unpaidDividas },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-950 dark:to-gray-900 p-3 md:p-6">
      {/* Welcome Card */}
      <WelcomeCard user={user} role={userRole} />

      {/* Header */}
      <div className="mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
              Dashboard
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-0.5">
              {format(new Date(), "EEEE, d 'de' MMMM 'de' yyyy", { locale: ptBR })}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-[130px] h-9 bg-white dark:bg-gray-900 border-0 shadow-sm text-sm">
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
              className="h-9 w-9 bg-white dark:bg-gray-900 border-0 shadow-sm"
              onClick={handleRefresh}
              disabled={refreshing}
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
            </Button>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6 mb-6">
        {userRole !== "OPERADOR" && (
          <StatCard
            title="Dívidas"
            value={stats.totalDividas}
            icon={<DollarSign className="w-3 h-3 md:w-4 md:h-4" />}
            color="orange"
            loading={isLoading}
          />
        )}

        <StatCard
          title="Vendas"
          value={stats.totalSales}
          icon={<ShoppingCart className="w-3 h-3 md:w-4 md:h-4" />}
          trend="up"
          trendValue="+8%"
          color="green"
          loading={isLoading}
        />

        <StatCard
          title="Valor Vendido"
          value={new Intl.NumberFormat("pt-AO", {
            style: "currency",
            currency: "AOA",
            maximumFractionDigits: 0,
          }).format(stats.totalSalesValue)}
          icon={<Wallet className="w-3 h-3 md:w-4 md:h-4" />}
          color="blue"
          loading={isLoading}
        />

        {userRole === "ADMINISTRADOR" && (
          <StatCard
            title="Funcionários"
            value={stats.totalUsers}
            icon={<Users className="w-3 h-3 md:w-4 md:h-4" />}
            color="violet"
            loading={isLoading}
          />
        )}
      </div>

      {/* Production Stats - APENAS Admin/Gerente */}
      {userRole !== "OPERADOR" && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6 mb-6">
          <StatCard
            title="Produções Hoje"
            value={`${stats.totalLitrosHoje.toLocaleString()} L`}
            icon={<Factory className="w-3 h-3 md:w-4 md:h-4" />}
            color="blue"
            loading={producoesLoading}
          />
          <StatCard
            title="Total Produções"
            value={stats.totalProducoes}
            icon={<Beaker className="w-3 h-3 md:w-4 md:h-4" />}
            color="violet"
            loading={producoesLoading}
          />
          <StatCard
            title="Matérias-Primas"
            value={stats.totalMateriasPrimas}
            icon={<Package className="w-3 h-3 md:w-4 md:h-4" />}
            color="orange"
            loading={materiasLoading}
          />
          <StatCard
            title="Produtos em Estoque"
            value={products?.length || 0}
            icon={<ShoppingCart className="w-3 h-3 md:w-4 md:h-4" />}
            color="green"
            loading={productsLoading}
          />
        </div>
      )}

      {/* Production & Materials Section */}
      {userRole !== "OPERADOR" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6 mb-6">
          <ProductionCard producoes={producoes || []} loading={producoesLoading} />
          <RawMaterialsCard materias={materiasPrimas || []} loading={materiasLoading} />
        </div>
      )}

      {/* Charts Section - Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6 mb-6">
        <SalesChart vendas={vendas || []} loading={vendasLoading} />
        {userRole !== "OPERADOR" && (
          <ProductionChart producoes={producoes || []} loading={producoesLoading} />
        )}
      </div>

      {/* Top Products + Status Dívidas */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6 mb-6">
        <div className="lg:col-span-1">
          {userRole !== "OPERADOR" && (
            <Card className="border-0 shadow-lg">
              <CardHeader className="pb-2">
                <CardTitle className="text-base md:text-lg flex items-center gap-2">
                  <PieChart className="w-4 h-4 md:w-5 md:h-5 text-violet-500" />
                  Status das Dívidas
                </CardTitle>
                <CardDescription className="text-xs">
                  {stats.totalDividas} dívidas no total
                </CardDescription>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <Skeleton className="h-[180px] w-full" />
                ) : (
                  <div className="space-y-4">
                    <DonutChart data={statusData} title="Status das Dívidas" />
                    <div className="grid grid-cols-2 gap-2">
                      <div className="text-center p-2 bg-green-50 rounded-lg">
                        <p className="text-lg font-bold text-green-600">{stats.paidDividas}</p>
                        <p className="text-xs text-gray-600">Pagas</p>
                      </div>
                      <div className="text-center p-2 bg-red-50 rounded-lg">
                        <p className="text-lg font-bold text-red-600">{stats.unpaidDividas}</p>
                        <p className="text-xs text-gray-600">Não Pagas</p>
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
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6 mb-6">
        <RecentActivityCard activities={activities} loading={isLoading} role={userRole} />

        {userRole !== "OPERADOR" && (
          <Card className="border-0 shadow-lg">
            <CardHeader className="pb-2">
              <CardTitle className="text-base md:text-lg flex items-center gap-2">
                <BarChart3 className="w-4 h-4 md:w-5 md:h-5 text-blue-500" />
                Distribuição de Clientes
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                </div>
              ) : (
                <DonutChart data={distributionData} title="Distribuição de Clientes" />
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Bottom Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6 mb-6">
        {userRole !== "OPERADOR" ? (
          <RecentDividasCard dividas={dividas || []} loading={isLoading} role={userRole} />
        ) : (
          <RecentSalesCard vendas={vendas || []} loading={vendasLoading} />
        )}

        {userRole !== "OPERADOR" && (
          <RecentSalesCard vendas={vendas || []} loading={vendasLoading} />
        )}
      </div>

      {/* Alerts & Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4">
        {userRole !== "OPERADOR" && <LowStockCard products={products} loading={productsLoading} />}

        {userRole !== "OPERADOR" && (
          <Card className="border-0 shadow-sm bg-gradient-to-r from-violet-50 to-purple-50 dark:from-violet-950/30 dark:to-purple-950/30">
            <CardContent className="p-3 md:p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-violet-100 dark:bg-violet-900/40 rounded-lg flex-shrink-0">
                  <Target className="w-4 h-4 text-violet-600" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-gray-600">Taxa de pagamento</p>
                  <p className="text-base md:text-lg font-semibold">
                    {stats.totalDividas > 0
                      ? Math.round((stats.paidDividas / stats.totalDividas) * 100)
                      : 0}
                    %
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <Card className="border-0 shadow-sm bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/30 dark:to-emerald-950/30">
          <CardContent className="p-3 md:p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 dark:bg-green-900/40 rounded-lg flex-shrink-0">
                <TrendingUpIcon className="w-4 h-4 text-green-600" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-gray-600">Ticket médio</p>
                <p className="text-base md:text-lg font-semibold truncate">
                  {stats.totalSales > 0
                    ? new Intl.NumberFormat("pt-AO", {
                      style: "currency",
                      currency: "AOA",
                      maximumFractionDigits: 0,
                    }).format(stats.totalSalesValue / stats.totalSales)
                    : "Kz 0"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-950/30 dark:to-cyan-950/30">
          <CardContent className="p-3 md:p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/40 rounded-lg flex-shrink-0">
                <Clock className="w-4 h-4 text-blue-600" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-gray-600">Última atualização</p>
                <p className="text-sm md:text-base font-semibold">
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