import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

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
import { invoiceRoutes } from "@/modules/services/api/invoices";
import { userRoutes } from "@/modules/services/api/user";
import { vendaRoutes } from "@/modules/services/api/vendas";
import {
  Activity,
  Award,
  BarChart3,
  ChevronRight,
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
  Wallet,
  ShoppingCart,
  Clock,
  CheckCircle2,
  AlertCircle,
  PanelTopInactiveIcon,
} from "lucide-react";
import { productRoutes } from "@/modules/services/api/product";

// Types para roles
type UserRole = "ADMINISTRADOR" | "OPERADOR" | "GERENTE";

const SimplePieChart = ({ data }: { data: any[] }) => {
  const colors = [
    "#8b5cf6",
    "#f59e0b",
    "#10b981",
    "#ef4444",
    "#3b82f6",
    "#ec4899",
  ];
  const total = data.reduce((acc, item) => acc + item.value, 0);

  return (
    <div className="space-y-3">
      {data.map((item, index) => (
        <div key={index} className="flex items-center gap-2">
          <div
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: colors[index % colors.length] }}
          />
          <div className="flex-1 flex justify-between text-sm">
            <span className="text-gray-600">{item.name}</span>
            <span className="font-medium">
              {Math.round((item.value / total) * 100)}%
            </span>
          </div>
        </div>
      ))}
    </div>
  );
};

// Card de estatística animado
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
  icon: React.ReactNode;
  trend?: "up" | "down";
  trendValue?: string;
  color?: string;
  loading?: boolean;
}) => {
  const colorClasses = {
    violet: "from-violet-500 to-purple-500",
    blue: "from-blue-500 to-cyan-500",
    green: "from-green-500 to-emerald-500",
    red: "from-red-500 to-rose-500",
    orange: "from-orange-500 to-amber-500",
  };

  return (
    <Card className="overflow-hidden border-0 shadow-lg bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-950">
      <CardContent className="p-6">
        {loading ? (
          <div className="space-y-3">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-3 w-20" />
          </div>
        ) : (
          <>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  {title}
                </p>
                <h3 className="text-3xl font-bold mt-2 bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
                  {typeof value === "number" ? value.toLocaleString() : value}
                </h3>
              </div>
              <div
                className={`p-3 rounded-xl bg-gradient-to-br ${colorClasses[color as keyof typeof colorClasses]} text-white shadow-lg`}
              >
                {icon}
              </div>
            </div>

            {trend && trendValue && (
              <div className="flex items-center gap-1 mt-4">
                {trend === "up" ? (
                  <TrendingUp className="w-4 h-4 text-green-500" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-red-500" />
                )}
                <span
                  className={`text-sm font-medium ${trend === "up" ? "text-green-600" : "text-red-600"}`}
                >
                  {trendValue}
                </span>
                <span className="text-xs text-gray-500 ml-1">
                  vs. mês anterior
                </span>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
};

// Card de atividade recente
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
    switch (tipo) {
      case "cliente":
        return <UserPlus className="w-4 h-4 text-blue-500" />;
      case "divida":
        return <DollarSign className="w-4 h-4 text-orange-500" />;
      case "usuario":
        return <Users className="w-4 h-4 text-violet-500" />;
      case "pagamento":
        return <CreditCard className="w-4 h-4 text-green-500" />;
      case "venda":
        return <ShoppingCart className="w-4 h-4 text-emerald-500" />;
      default:
        return <Activity className="w-4 h-4 text-gray-500" />;
    }
  };

  // Para OPERADOR, mostrar apenas atividades relacionadas a vendas
  const filteredActivities =
    role === "OPERADOR"
      ? activities.filter((a) => a.tipo === "venda" || a.tipo === "pagamento")
      : activities;

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Activity className="w-5 h-5 text-violet-500" />
          Atividades Recentes
        </CardTitle>
        {role === "OPERADOR" && (
          <CardDescription>Suas atividades de venda</CardDescription>
        )}
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[300px] pr-4">
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex items-center gap-3">
                  <Skeleton className="h-8 w-8 rounded-full" />
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-3 w-3/4" />
                    <Skeleton className="h-2 w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredActivities.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Activity className="w-12 h-12 mx-auto mb-3 opacity-20" />
              <p>Nenhuma atividade recente</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredActivities.map((activity, index) => (
                <div
                  key={index}
                  className="flex items-start gap-3 group hover:bg-gray-50 p-2 rounded-lg transition-colors"
                >
                  <div className="p-2 rounded-full bg-gray-100 group-hover:bg-white transition-colors">
                    {getActivityIcon(activity.tipo)}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{activity.descricao}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-gray-500">
                        {activity.usuario}
                      </span>
                      <span className="text-xs text-gray-300">•</span>
                      <span className="text-xs text-gray-500">
                        {activity.timestamp}
                      </span>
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

// Card de vendas recentes (apenas para OPERADOR)
const RecentSalesCard = ({
  vendas,
  loading,
}: {
  vendas: any[];
  loading?: boolean;
}) => {
  const now = new Date();
  const vendasOrdenadas = [...(vendas || [])].sort(
    (a, b) =>
      new Date(b.date_venda).getTime() - new Date(a.date_venda).getTime(),
  );

  const vendasMesAtual = vendasOrdenadas.filter((v) => {
    if (!v.date_venda) return false;
    const date = new Date(v.date_venda);

    return (
      date.getMonth() === now.getMonth() &&
      date.getFullYear() === now.getFullYear()
    );
  });

  const vendasRecentes =
    vendasMesAtual.length >= 5
      ? vendasMesAtual.slice(0, 5)
      : vendasOrdenadas.slice(0, 5);

  return (
    <Card className="border-0 shadow-lg col-span-2">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-emerald-500" />
            Vendas Recentes
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : vendasRecentes.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <ShoppingCart className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p>Nenhuma venda recente</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Produto</TableHead>
                <TableHead>Quantidade</TableHead>
                <TableHead className="text-right">Valor</TableHead>
                <TableHead>Data</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {vendasRecentes.map((venda) => (
                <TableRow
                  key={venda.id}
                  className="cursor-pointer hover:bg-gray-50"
                >
                  <TableCell className="font-medium">
                    {venda.name_product}
                  </TableCell>
                  <TableCell>{venda.quantity}</TableCell>
                  <TableCell className="text-right">
                    {new Intl.NumberFormat("pt-AO", {
                      style: "currency",
                      currency: "AOA",
                    }).format(venda.price * venda.quantity)}
                  </TableCell>
                  <TableCell className="text-sm text-gray-500">
                    {venda.date_venda
                      ? format(new Date(venda.date_venda), "dd/MM/yyyy")
                      : "N/A"}
                  </TableCell>
                  <TableCell>
                    <Badge className="bg-green-100 text-green-800">
                      <CheckCircle2 className="w-3 h-3 mr-1" />
                      Concluída
                    </Badge>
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

// Card de dívidas recentes
const RecentDividasCard = ({
  dividas,
  loading,
  role,
}: {
  dividas: any[];
  loading?: boolean;
  role?: UserRole;
}) => {

  const [isModalVerTodas, setIsModalVerTodas] = useState(false);
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PAGAS":
        return (
          <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
            Pago
          </Badge>
        );
      case "NAO_PAGAS":
        return (
          <Badge className="bg-red-100 text-red-800 hover:bg-red-100">
            Não Pago
          </Badge>
        );
      default:
        return (
          <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">
            Pendente
          </Badge>
        );
    }
  };

  // GERENTE e ADMINISTRADOR veem todas as dívidas, OPERADOR não vê
  if (role === "OPERADOR") return null;

  {!isModalVerTodas && (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PanelTopInactiveIcon className="w-5 h-5 text-yellow-600" />
                Dívidas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form className="space-y-4">
                <input type="hidden"  />
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">Nome</label>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Categoria</label>
                 
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Preço</label>
                 
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Quantidade</label>
                  
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Data de Validade</label>
                  <p className="text-xs text-gray-500 mb-1">
                    * Coloque a data correta!
                  </p>
                  
                </div>

                <div className="flex justify-end gap-2 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsModalVerTodas(false)}
                  >
                    Fechar
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

  return (
    <Card className="border-0 shadow-lg col-span-2">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <ReceiptText className="w-5 h-5 text-orange-500" />
            Dívidas Recentes
          </CardTitle>
          <Button onClick={()=>setIsModalVerTodas(true)} variant="ghost" size="sm" className="text-xs">
            Ver todas <ChevronRight className="w-3 h-3 ml-1" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : dividas.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <ReceiptText className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p>Nenhuma dívida recente</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Cliente</TableHead>
                <TableHead>Valor</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Vencimento</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {dividas.slice(0, 5).map((divida) => (
                <TableRow
                  key={divida.id}
                  className="cursor-pointer hover:bg-gray-50"
                >
                  <TableCell className="font-medium">
                    {divida.clients?.name || "N/A"}
                  </TableCell>
                  <TableCell>
                    {new Intl.NumberFormat("pt-AO", {
                      style: "currency",
                      currency: "AOA",
                    }).format(divida.price || 0)}
                  </TableCell>
                  <TableCell>{getStatusBadge(divida.approval)}</TableCell>
                  <TableCell className="text-sm text-gray-500">
                    {divida.date
                      ? format(new Date(divida.date), "dd/MM/yyyy")
                      : "N/A"}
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



// Card de produtos com estoque baixo (apenas para GERENTE e ADMINISTRADOR)
const LowStockCard = ({
  products,
  loading,
}: {
  products: any[];
  loading?: boolean;
}) => {
  const lowStockProducts =
    products?.filter(
      (p) => Number(p.quantity) <= 5 && Number(p.quantity) > 0,
    ) || [];
  const outOfStockProducts =
    products?.filter((p) => Number(p.quantity) === 0) || [];

  if (lowStockProducts.length === 0 && outOfStockProducts.length === 0)
    return null;

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-orange-500" />
          Alertas de Estoque
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-3">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        ) : (
          <div className="space-y-4">
            {lowStockProducts.length > 0 && (
              <div>
                <p className="text-sm font-medium text-orange-600 mb-2">
                  Estoque Baixo (≤ 5)
                </p>
                {lowStockProducts.slice(0, 3).map((product) => (
                  <div
                    key={product.id_product}
                    className="flex justify-between items-center py-2 border-b"
                  >
                    <span className="text-sm">{product.name_product}</span>
                    <Badge
                      variant="outline"
                      className="bg-orange-50 text-orange-600"
                    >
                      {product.quantity} unidades
                    </Badge>
                  </div>
                ))}
              </div>
            )}
            {outOfStockProducts.length > 0 && (
              <div>
                <p className="text-sm font-medium text-red-600 mb-2">
                  Produtos Esgotados
                </p>
                {outOfStockProducts.slice(0, 3).map((product) => (
                  <div
                    key={product.id_product}
                    className="flex justify-between items-center py-2 border-b"
                  >
                    <span className="text-sm">{product.name_product}</span>
                    <Badge variant="outline" className="bg-red-50 text-red-600">
                      Esgotado
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

// Card de distribuição
const DistributionCard = ({
  title,
  icon,
  data,
  loading,
}: {
  title: string;
  icon: React.ReactNode;
  data: any[];
  loading?: boolean;
}) => {
  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          {icon}
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-3">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
          </div>
        ) : data.length === 0 ? (
          <div className="text-center py-4 text-gray-500">
            <PieChart className="w-8 h-8 mx-auto mb-2 opacity-20" />
            <p className="text-sm">Sem dados</p>
          </div>
        ) : (
          <SimplePieChart data={data} />
        )}
      </CardContent>
    </Card>
  );
};

// Componente de boas-vindas baseado no role
const WelcomeCard = ({ user, role }: { user: any; role: UserRole }) => {
  const getRoleMessage = () => {
    switch (role) {
      case "ADMINISTRADOR":
        return "Você tem acesso total ao sistema. Gerencie usuários, clientes, vendas e dívidas.";
      case "GERENTE":
        return "Gerencie clientes, vendas, dívidas e acompanhe o estoque da loja.";
      case "OPERADOR":
        return "Registre vendas, emita faturas e acompanhe suas atividades diárias.";
      default:
        return "Bem-vindo ao sistema.";
    }
  };

  return (
    <Card className="border-0 shadow-lg bg-gradient-to-r from-violet-600 to-purple-600 text-white mb-6">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">
              Olá, {user?.name || "Usuário"}!
            </h2>
            <p className="text-white/80 mt-1">{getRoleMessage()}</p>
            <div className="mt-3">
              <Badge className="bg-white/20 text-white border-0">{role}</Badge>
            </div>
          </div>
          <div className="p-4 bg-white/20 rounded-full">
            {role === "ADMINISTRADOR" && <Award className="w-8 h-8" />}
            {role === "GERENTE" && <BarChart3 className="w-8 h-8" />}
            {role === "OPERADOR" && <ShoppingCart className="w-8 h-8" />}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export const Dashboard = () => {
  const { user } = useAuthStore();
  const [timeRange, setTimeRange] = useState("month");
  const [refreshing, setRefreshing] = useState(false);
  const [activities, setActivities] = useState<any[]>([]);

  const userRole = (user?.role as UserRole) || "OPERADOR";

  // Queries baseadas no role
  const { data: clients, isLoading: clientsLoading } = useQuery({
    queryKey: ["clients"],
    queryFn: async () => {
      const response = await clientRoutes.getAll();
      return response || [];
    },
    enabled: userRole !== "OPERADOR", // OPERADOR não vê clientes
  });

  const { data: invoices, isLoading: invoicesLoading } = useQuery({
    queryKey: ["invoices"],
    queryFn: async () => {
      const response = await invoiceRoutes.getAll();
      return response?.invoices || [];
    },
    enabled: userRole !== "OPERADOR", // OPERADOR não vê dívidas
  });

  const { data: users, isLoading: usersLoading } = useQuery({
    queryKey: ["users"],
    queryFn: async () => {
      const response = await userRoutes.getAllUser();
      return response || [];
    },
    enabled: userRole === "ADMINISTRADOR", // Apenas ADMINISTRADOR vê usuários
  });

  const { data: products, isLoading: productsLoading } = useQuery({
    queryKey: ["products"],
    queryFn: async () => {
      const response = await productRoutes.getAll();
      return response || [];
    },
    enabled: userRole !== "OPERADOR", // GERENTE e ADMINISTRADOR veem produtos
  });

  const { data: vendas, isLoading: vendasLoading } = useQuery({
    queryKey: ["vendas"],
    queryFn: async () => {
      const response = await vendaRoutes.getAll();
      return response || [];
    },
    enabled: true, // Todos podem ver suas vendas
  });

  // Calcular métricas baseadas no role
  const totalClients = clients?.length || 0;
  const totalInvoices = invoices?.length || 0;
  const totalUsers = users?.length || 0;
  const totalSales = vendas?.length || 0;

  const totalSalesValue =
    vendas?.reduce(
      (acc: any, venda: any) => acc + venda.price * venda.quantity,
      0,
    ) || 0;
  const paidInvoices =
    invoices?.filter((inv) => inv.approval === "PAGAS") || [];
  const unpaidInvoices =
    invoices?.filter((inv) => inv.approval === "NAO_PAGAS") || [];

  const paidValue = paidInvoices.reduce(
    (acc, inv) => acc + (inv.price || 0),
    0,
  );
  const unpaidValue = unpaidInvoices.reduce(
    (acc, inv) => acc + (inv.price || 0),
    0,
  );

  // Dados para gráficos
  const statusData = [
    { name: "Pagas", value: paidInvoices.length },
    { name: "Não Pagas", value: unpaidInvoices.length },
  ];

  // Gerar atividades recentes baseadas em dados reais e role
  useEffect(() => {
    const newActivities = [] as any[];

    // Para OPERADOR, focar em vendas
    if (userRole === "OPERADOR" && vendas && vendas.length > 0) {
      const lastVendas = vendas.slice(-5);
      lastVendas.forEach((venda: any) => {
        newActivities.push({
          tipo: "venda",
          descricao: `Venda realizada: ${venda.quantity}x ${venda.name_product}`,
          usuario: user?.name || "Sistema",
          timestamp: format(new Date(venda.date_venda || new Date()), "HH:mm"),
        });
      });
    }

    // Para ADMINISTRADOR e GERENTE
    if (userRole !== "OPERADOR") {
      if (clients && clients.length > 0) {
        const lastClients = clients.slice(-3);
        lastClients.forEach((client: any) => {
          newActivities.push({
            tipo: "cliente",
            descricao: `Novo cliente cadastrado: ${client.name}`,
            usuario: "Sistema",
            timestamp: format(new Date(), "HH:mm"),
          });
        });
      }

      if (invoices && invoices.length > 0) {
        const lastInvoices = invoices.slice(-3);
        lastInvoices.forEach((inv: any) => {
          newActivities.push({
            tipo: inv.approval === "PAGAS" ? "pagamento" : "divida",
            descricao:
              inv.approval === "PAGAS"
                ? `Pagamento recebido de ${inv.client?.name || "cliente"}`
                : `Nova dívida registrada para ${inv.client?.name || "cliente"}`,
            usuario: "Sistema",
            timestamp: format(new Date(inv.date || new Date()), "HH:mm"),
          });
        });
      }
    }

    setActivities(
      newActivities.sort((a, b) => b.timestamp.localeCompare(a.timestamp)),
    );
  }, [clients, invoices, vendas, userRole, user]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([
      clientRoutes.getAll(),
      invoiceRoutes.getAll(),
      userRoutes.getAllUser(),
      productRoutes.getAll(),
      vendaRoutes.getAll(),
    ]);
    setTimeout(() => {
      setRefreshing(false);
      toast.success("Dados atualizados com sucesso!");
    }, 1000);
  };

  const isLoading =
    clientsLoading ||
    invoicesLoading ||
    usersLoading ||
    productsLoading ||
    vendasLoading;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-950 dark:to-gray-900 p-6">
      {/* Welcome Card baseado no role */}
      <WelcomeCard user={user} role={userRole} />

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
              Dashboard
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Visão geral do seu negócio •{" "}
              {format(new Date(), "EEEE, d 'de' MMMM 'de' yyyy", {
                locale: ptBR,
              })}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-[140px] bg-white dark:bg-gray-900 border-0 shadow-sm">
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
              className="bg-white dark:bg-gray-900 border-0 shadow-sm"
              onClick={handleRefresh}
              disabled={refreshing}
            >
              <RefreshCw
                className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`}
              />
            </Button>
          </div>
        </div>
      </div>

      {/* Cards de estatísticas baseados no role */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        {userRole !== "OPERADOR" && (
          <StatCard
            title="Total de Dívidas"
            value={totalInvoices}
            icon={<DollarSign className="w-6 h-6" />}
            color="orange"
            loading={isLoading}
          />
        )}

        <StatCard
          title="Total de Vendas"
          value={totalSales}
          icon={<ShoppingCart className="w-6 h-6" />}
          trend="up"
          trendValue="+8%"
          color="green"
          loading={isLoading}
        />

        <StatCard
          title="Valor em Vendas"
          value={new Intl.NumberFormat("pt-AO", {
            style: "currency",
            currency: "AOA",
            maximumFractionDigits: 0,
          }).format(totalSalesValue)}
          icon={<Wallet className="w-6 h-6" />}
          color="blue"
          loading={isLoading}
        />

        {userRole === "ADMINISTRADOR" && (
          <StatCard
            title="Funcionários"
            value={totalUsers}
            icon={<Users className="w-6 h-6" />}
            color="green"
            loading={isLoading}
          />
        )}
      </div>

      {/* Gráficos e tabelas baseados no role */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Status das Dívidas - apenas para ADMINISTRADOR e GERENTE */}
        {userRole !== "OPERADOR" && (
          <Card className="border-0 shadow-lg lg:col-span-1">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <PieChart className="w-5 h-5 text-violet-500" />
                Status das Dívidas
              </CardTitle>
              <CardDescription>
                {totalInvoices} dívidas no total
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-[200px] w-full" />
              ) : (
                <div className="space-y-4">
                  <SimplePieChart data={statusData} />

                  <div className="grid grid-cols-2 gap-4 pt-4">
                    <div className="text-center p-3 bg-green-50 rounded-lg">
                      <p className="text-2xl font-bold text-green-600">
                        {paidInvoices.length}
                      </p>
                      <p className="text-xs text-gray-600">Pagas</p>
                      <p className="text-xs font-medium text-green-600 mt-1">
                        {new Intl.NumberFormat("pt-AO", {
                          style: "currency",
                          currency: "AOA",
                          maximumFractionDigits: 0,
                        }).format(paidValue)}
                      </p>
                    </div>
                    <div className="text-center p-3 bg-red-50 rounded-lg">
                      <p className="text-2xl font-bold text-red-600">
                        {unpaidInvoices.length}
                      </p>
                      <p className="text-xs text-gray-600">Não Pagas</p>
                      <p className="text-xs font-medium text-red-600 mt-1">
                        {new Intl.NumberFormat("pt-AO", {
                          style: "currency",
                          currency: "AOA",
                          maximumFractionDigits: 0,
                        }).format(unpaidValue)}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Atividades Recentes - todos veem */}
        <RecentActivityCard
          activities={activities}
          loading={isLoading}
          role={userRole}
        />

        {/* Distribuição - apenas ADMINISTRADOR e GERENTE */}
        {userRole !== "OPERADOR" && (
          <DistributionCard
            title="Distribuição de Clientes"
            icon={<BarChart3 className="w-5 h-5 text-blue-500" />}
            data={[
              { name: "Com dívidas", value: unpaidInvoices.length },
              {
                name: "Sem dívidas",
                value: Math.max(0, totalClients - unpaidInvoices.length),
              },
            ]}
            loading={isLoading}
          />
        )}

        {/* Alertas de Estoque - apenas GERENTE e ADMINISTRADOR */}
        {userRole !== "OPERADOR" && (
          <LowStockCard products={products} loading={productsLoading} />
        )}
      </div>

      {/* Tabelas baseadas no role */}
      {userRole !== "OPERADOR" ? (
        <RecentDividasCard
          dividas={invoices || []}
          loading={isLoading}
          role={userRole}
        />
      ) : (
        <RecentSalesCard vendas={vendas || []} loading={vendasLoading} />
      )}

      {/* Footer com métricas adicionais */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
        {userRole !== "OPERADOR" && (
          <Card className="border-0 shadow-sm bg-gradient-to-r from-violet-50 to-purple-50">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-violet-100 rounded-lg">
                  <Target className="w-4 h-4 text-violet-600" />
                </div>
                <div>
                  <p className="text-xs text-gray-600">Taxa de pagamento</p>
                  <p className="text-lg font-semibold">
                    {totalInvoices > 0
                      ? Math.round((paidInvoices.length / totalInvoices) * 100)
                      : 0}
                    %
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <Card className="border-0 shadow-sm bg-gradient-to-r from-green-50 to-emerald-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <ShoppingCart className="w-4 h-4 text-green-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Ticket médio</p>
                <p className="text-lg font-semibold">
                  {totalSales > 0
                    ? new Intl.NumberFormat("pt-AO", {
                        style: "currency",
                        currency: "AOA",
                        maximumFractionDigits: 0,
                      }).format(totalSalesValue / totalSales)
                    : "Kz 0"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-gradient-to-r from-blue-50 to-cyan-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Clock className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Última atualização</p>
                <p className="text-sm font-semibold">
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
