import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  TrendingUp,
  TrendingDown,
  Users,
  DollarSign,
  MoreHorizontal,
  Download,
  RefreshCw,
  Eye,
  EyeOff,
  ChevronRight,
  AlertCircle,
  CheckCircle2,
  XCircle,
  LoaderCircle,
  CreditCard,
  Banknote,
  Wallet,
  PieChart,
  BarChart3,
  LineChart,
  Activity,
  Zap,
  Target,
  Award,
  UserPlus,
  UserMinus,
  Phone,
  Mail,
  MapPin,
  Building,
  Package,
  Truck,
  Receipt,
  ReceiptText,
  Home,
  Settings,
  LogOut,
  Bell,
  Search,
  Filter,
  Grid3x3,
  List,
  Sparkles,
  Rocket,
  Shield,
  Globe,
  Github,
  Twitter,
  Linkedin,
  Instagram,
  Facebook,
  Youtube,
  Twitch,
  Disc,
  Music,
  Video,
  Image,
  Camera,
  Mic,
  Headphones,
  Speaker,
  Smartphone,
  Tablet,
  Laptop,
  Monitor,
  Printer,
  Keyboard,
  Mouse,
  HardDrive,
  Cpu,
  MemoryStick,
  BatteryCharging,
  BatteryMedium,
  BatteryLow,
  BatteryWarning,
  Wifi,
  WifiOff,
  Bluetooth,
  BluetoothConnected,
  BluetoothOff,
  BluetoothSearching,
  Volume1,
  Volume2,
  VolumeX,
  Volume,
  Maximize2,
  Minimize2,
  Sun,
  Moon,
  Sunrise,
  Sunset,
  Cloud,
  CloudRain,
  CloudSnow,
  CloudLightning,
  CloudDrizzle,
  CloudFog,
  CloudOff,
  Wind,
  Thermometer,
  Droplets,
  Waves,
  Umbrella,
  UmbrellaOff,
  Leaf,
  Flower2,
  TreePine,
  TreeDeciduous,
  Mountain,
  Sunrise as SunriseIcon,
  Sunset as SunsetIcon,
  CloudSun,
  CloudMoon,
  CloudSunRain,
  CloudMoonRain,
} from "lucide-react";
import { format, subDays, subMonths, startOfMonth, endOfMonth, isWithinInterval } from "date-fns";
import { ptBR } from "date-fns/locale";

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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

import { clientRoutes } from "@/modules/services/api/clients";
import { invoiceRoutes } from "@/modules/services/api/invoices";
import { userRoutes } from "@/modules/services/api/user";

// Componentes de gráficos (simplificados para não usar recharts)
const SimpleBarChart = ({ data, color = "#8b5cf6" }: { data: any[]; color?: string }) => {
  const maxValue = Math.max(...data.map(d => d.value));
  
  return (
    <div className="space-y-2">
      {data.map((item, index) => (
        <div key={index} className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-gray-600">{item.name}</span>
            <span className="font-medium">{item.value}</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
            <div 
              className="h-full rounded-full transition-all duration-500 ease-out"
              style={{ 
                width: `${(item.value / maxValue) * 100}%`,
                backgroundColor: color 
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
};

const SimpleLineChart = ({ data, color = "#8b5cf6" }: { data: any[]; color?: string }) => {
  const maxValue = Math.max(...data.map(d => d.value));
  const minValue = Math.min(...data.map(d => d.value));
  
  return (
    <div className="relative h-32">
      <div className="absolute inset-0 flex items-end">
        {data.map((item, index) => (
          <div key={index} className="flex-1 flex flex-col items-center group">
            <div className="relative w-full flex justify-center">
              <div 
                className="w-1.5 bg-gradient-to-t rounded-t-full transition-all duration-500 group-hover:w-2"
                style={{ 
                  height: `${(item.value / maxValue) * 80}px`,
                  backgroundColor: color 
                }}
              />
              <div className="absolute -top-6 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-800 text-white text-xs rounded px-1.5 py-0.5 whitespace-nowrap">
                {item.value}
              </div>
            </div>
            <span className="text-[10px] text-gray-500 mt-1 rotate-45 origin-left">{item.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const SimplePieChart = ({ data }: { data: any[] }) => {
  const colors = ["#8b5cf6", "#f59e0b", "#10b981", "#ef4444", "#3b82f6", "#ec4899"];
  const total = data.reduce((acc, item) => acc + item.value, 0);
  
  return (
    <div className="space-y-3">
      {data.map((item, index) => (
        <div key={index} className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: colors[index % colors.length] }} />
          <div className="flex-1 flex justify-between text-sm">
            <span className="text-gray-600">{item.name}</span>
            <span className="font-medium">{Math.round((item.value / total) * 100)}%</span>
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
  loading 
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
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{title}</p>
                <h3 className="text-3xl font-bold mt-2 bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
                  {typeof value === 'number' ? value.toLocaleString() : value}
                </h3>
              </div>
              <div className={`p-3 rounded-xl bg-gradient-to-br ${colorClasses[color as keyof typeof colorClasses]} text-white shadow-lg`}>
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
                <span className={`text-sm font-medium ${trend === "up" ? "text-green-600" : "text-red-600"}`}>
                  {trendValue}
                </span>
                <span className="text-xs text-gray-500 ml-1">vs. mês anterior</span>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
};

// Card de atividade recente
const RecentActivityCard = ({ activities, loading }: { activities: any[]; loading?: boolean }) => {
  const getActivityIcon = (tipo: string) => {
    switch (tipo) {
      case "cliente": return <UserPlus className="w-4 h-4 text-blue-500" />;
      case "divida": return <DollarSign className="w-4 h-4 text-orange-500" />;
      case "usuario": return <Users className="w-4 h-4 text-violet-500" />;
      case "pagamento": return <CreditCard className="w-4 h-4 text-green-500" />;
      default: return <Activity className="w-4 h-4 text-gray-500" />;
    }
  };

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Activity className="w-5 h-5 text-violet-500" />
          Atividades Recentes
        </CardTitle>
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
          ) : activities.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Activity className="w-12 h-12 mx-auto mb-3 opacity-20" />
              <p>Nenhuma atividade recente</p>
            </div>
          ) : (
            <div className="space-y-4">
              {activities.map((activity, index) => (
                <div key={index} className="flex items-start gap-3 group hover:bg-gray-50 p-2 rounded-lg transition-colors">
                  <div className="p-2 rounded-full bg-gray-100 group-hover:bg-white transition-colors">
                    {getActivityIcon(activity.tipo)}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{activity.descricao}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-gray-500">{activity.usuario}</span>
                      <span className="text-xs text-gray-300">•</span>
                      <span className="text-xs text-gray-500">{activity.timestamp}</span>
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

// Card de dívidas recentes
const RecentDividasCard = ({ dividas, loading }: { dividas: any[]; loading?: boolean }) => {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pago":
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Pago</Badge>;
      case "atrasado":
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Atrasado</Badge>;
      default:
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Pendente</Badge>;
    }
  };

  return (
    <Card className="border-0 shadow-lg col-span-2">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <ReceiptText className="w-5 h-5 text-orange-500" />
            Dívidas Recentes
          </CardTitle>
          <Button variant="ghost" size="sm" className="text-xs">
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
                <TableRow key={divida.id} className="cursor-pointer hover:bg-gray-50">
                  <TableCell className="font-medium">{divida.cliente?.name || "N/A"}</TableCell>
                  <TableCell>
                    {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(divida.price || 0)}
                  </TableCell>
                  <TableCell>{getStatusBadge(divida.approval)}</TableCell>
                  <TableCell className="text-sm text-gray-500">
                    {divida.date ? format(new Date(divida.date), "dd/MM/yyyy") : "N/A"}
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

// Card de distribuição
const DistributionCard = ({ 
  title, 
  icon, 
  data, 
  loading 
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

export const Dashboard = () => {
  const [timeRange, setTimeRange] = useState("month");
  const [refreshing, setRefreshing] = useState(false);
  const [activities, setActivities] = useState<any[]>([]);

  // Queries existentes
  const { data: clients, isLoading: clientsLoading } = useQuery({
    queryKey: ["clients"],
    queryFn: async () => {
      const response = await clientRoutes.getAll();
      return response || [];
    },
  });

  const { data: invoices, isLoading: invoicesLoading } = useQuery({
    queryKey: ["invoices"],
    queryFn: async () => {
      const response = await invoiceRoutes.getAll();
      return response?.invoices || [];
    },
  });

  const { data: users, isLoading: usersLoading } = useQuery({
    queryKey: ["users"],
    queryFn: async () => {
      const response = await userRoutes.getAllUser();
      return response || [];
    },
  });

  // Calcular métricas
  const totalClients = clients?.length || 0;
  const totalInvoices = invoices?.length || 0;
  const totalUsers = users?.length || 0;
  
  const totalDividasValue = invoices?.reduce((acc, inv) => acc + (inv.price || 0), 0) || 0;
  const paidInvoices = invoices?.filter(inv => inv.approval === "PAGAS") || [];
  const unpaidInvoices = invoices?.filter(inv => inv.approval === "NAO_PAGAS") || [];
  
  const paidValue = paidInvoices.reduce((acc, inv) => acc + (inv.price || 0), 0);
  const unpaidValue = unpaidInvoices.reduce((acc, inv) => acc + (inv.price || 0), 0);

  // Dados para gráficos
  const statusData = [
    { name: "Pagas", value: paidInvoices.length },
    { name: "Não Pagas", value: unpaidInvoices.length },
  ];

  // Gerar atividades recentes baseadas em dados reais
  useEffect(() => {
    const newActivities = [] as any[];
    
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
          descricao: inv.approval === "PAGAS" 
            ? `Pagamento recebido de ${inv.client?.name || "cliente"}`
            : `Nova dívida registrada para ${inv.client?.name || "cliente"}`,
          usuario: "Sistema",
          timestamp: format(new Date(inv.date || new Date()), "HH:mm"),
        });
      });
    }
    
    setActivities(newActivities.sort((a, b) => b.timestamp.localeCompare(a.timestamp)));
  }, [clients, invoices]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([
      clientRoutes.getAll(),
      invoiceRoutes.getAll(),
      userRoutes.getAllUser(),
    ]);
    setTimeout(() => {
      setRefreshing(false);
      toast.success("Dados atualizados com sucesso!");
    }, 1000);
  };

  const isLoading = clientsLoading || invoicesLoading || usersLoading;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-950 dark:to-gray-900 p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
              Dashboard
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Visão geral do seu negócio • {format(new Date(), "EEEE, d 'de' MMMM 'de' yyyy", { locale: ptBR })}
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
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            </Button>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" className="bg-white dark:bg-gray-900 border-0 shadow-sm">
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuLabel>Opções</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <Download className="w-4 h-4 mr-2" />
                  Exportar relatório
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Bell className="w-4 h-4 mr-2" />
                  Configurar alertas
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Settings className="w-4 h-4 mr-2" />
                  Personalizar
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      {/* Cards de estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <StatCard
          title="Total de Clientes"
          value={totalClients}
          icon={<Users className="w-6 h-6" />}
          trend="up"
          trendValue="+12%"
          color="violet"
          loading={isLoading}
        />
        
        <StatCard
          title="Total de Dívidas"
          value={totalInvoices}
          icon={<DollarSign className="w-6 h-6" />}
          color="orange"
          loading={isLoading}
        />
        
        <StatCard
          title="Valor em Dívidas"
          value={new Intl.NumberFormat('pt-AO', { 
            style: 'currency', 
            currency: 'AOA',
            maximumFractionDigits: 0
          }).format(totalDividasValue)}
          icon={<Wallet className="w-6 h-6" />}
          color="blue"
          loading={isLoading}
        />
        
        <StatCard
          title="Funcionários"
          value={totalUsers}
          icon={<Users className="w-6 h-6" />}
          color="green"
          loading={isLoading}
        />
      </div>

      {/* Gráficos e tabelas */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Gráfico de barras simples para status */}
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
                    <p className="text-2xl font-bold text-green-600">{paidInvoices.length}</p>
                    <p className="text-xs text-gray-600">Pagas</p>
                    <p className="text-xs font-medium text-green-600 mt-1">
                      {new Intl.NumberFormat('pt-AO', { 
                        style: 'currency', 
                        currency: 'AOA',
                        maximumFractionDigits: 0
                      }).format(paidValue)}
                    </p>
                  </div>
                  <div className="text-center p-3 bg-red-50 rounded-lg">
                    <p className="text-2xl font-bold text-red-600">{unpaidInvoices.length}</p>
                    <p className="text-xs text-gray-600">Não Pagas</p>
                    <p className="text-xs font-medium text-red-600 mt-1">
                      {new Intl.NumberFormat('pt-AO', { 
                        style: 'currency', 
                        currency: 'AOA',
                        maximumFractionDigits: 0
                      }).format(unpaidValue)}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Atividades Recentes */}
        <RecentActivityCard activities={activities} loading={isLoading} />

        {/* Distribuição de Clientes (mock baseado em dados reais) */}
        <DistributionCard
          title="Distribuição"
          icon={<BarChart3 className="w-5 h-5 text-blue-500" />}
          data={[
            { name: "Com dívidas", value: unpaidInvoices.length },
            { name: "Sem dívidas", value: Math.max(0, totalClients - unpaidInvoices.length) },
          ]}
          loading={isLoading}
        />
      </div>

      {/* Tabela de dívidas recentes */}
      <RecentDividasCard dividas={invoices || []} loading={isLoading} />

      {/* Footer com métricas adicionais */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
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
                    : 0}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-gradient-to-r from-blue-50 to-cyan-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Users className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Média de dívidas por cliente</p>
                <p className="text-lg font-semibold">
                  {totalClients > 0 
                    ? (totalInvoices / totalClients).toFixed(1) 
                    : 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-gradient-to-r from-green-50 to-emerald-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <Award className="w-4 h-4 text-green-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Maior dívida</p>
                <p className="text-lg font-semibold">
                  {new Intl.NumberFormat('pt-AO', { 
                    style: 'currency', 
                    currency: 'AOA',
                    maximumFractionDigits: 0
                  }).format(Math.max(...(invoices?.map(i => i.price || 0) || [0])))}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};