import { clientRoutes } from "@/modules/services/api/clients";
import { estoqueRoutes } from "@/modules/services/api/estoque";
import { productRoutes } from "@/modules/services/api/product";
import { userRoutes } from "@/modules/services/api/user";
import { useQuery } from "@tanstack/react-query";
import { 
  Users, 
  Users2, 
  ShoppingCart, 
  Package,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  DollarSign,
  Clock,
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
  Sparkles,
  UserPlus,
  UserMinus,
  Box,
  Warehouse,
  Store,
  BarChart3,
  Activity,
  Zap,
  Target,
  Award,
  Heart,
  Star,
  Gift,
  Coffee,
  Smile,
  ThumbsUp,
  Rocket,
  Globe,
  Shield,
  Sun,
  Moon,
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
  Leaf,
  Flower2,
  TreePine,
  TreeDeciduous,
  Mountain,
  Sunrise,
  Sunset,
  CloudSun,
  CloudMoon,
  CloudSunRain,
  CloudMoonRain,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

interface StatCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon: React.ReactNode;
  trend?: "up" | "down";
  trendValue?: string;
  color?: string;
  loading?: boolean;
}

const StatCard = ({ 
  title, 
  value, 
  subtitle, 
  icon, 
  trend, 
  trendValue,
  color = "#B032E7",
  loading 
}: StatCardProps) => {
  const colorClasses = {
    "#B032E7": "from-violet-500 to-purple-500",
    "#10b981": "from-green-500 to-emerald-500",
    "#f59e0b": "from-orange-500 to-amber-500",
    "#ef4444": "from-red-500 to-rose-500",
    "#3b82f6": "from-blue-500 to-cyan-500",
  };

  const bgGradient = colorClasses[color as keyof typeof colorClasses] || "from-violet-500 to-purple-500";

  return (
    <Card className="border-0 shadow-lg overflow-hidden group hover:shadow-xl transition-all duration-300">
      <CardContent className="p-0">
        {loading ? (
          <div className="p-6 space-y-3">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-3 w-20" />
          </div>
        ) : (
          <>
            {/* Header com gradiente */}
            <div className={`bg-gradient-to-r ${bgGradient} px-6 py-3 flex items-center justify-between`}>
              <h2 className="text-sm font-medium text-white/90">{title}</h2>
              <div className="p-1.5 bg-white/20 rounded-lg backdrop-blur-sm">
                {icon}
              </div>
            </div>

            {/* Conteúdo principal */}
            <div className="p-6">
              <div className="flex items-end justify-between mb-2">
                <div>
                  <span className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
                    {value}
                  </span>
                  {trend && (
                    <Badge 
                      variant="outline" 
                      className={`ml-2 ${trend === "up" ? "bg-green-50 text-green-700 border-green-200" : "bg-red-50 text-red-700 border-red-200"}`}
                    >
                      {trend === "up" ? <TrendingUp className="w-3 h-3 mr-1" /> : <TrendingDown className="w-3 h-3 mr-1" />}
                      {trendValue}
                    </Badge>
                  )}
                </div>
              </div>

              {/* Subtítulo com ícone */}
              {subtitle && (
                <div className="flex items-center gap-1 text-xs text-gray-500">
                  <Clock className="w-3 h-3" />
                  <span>{subtitle}</span>
                </div>
              )}

              {/* Barra de progresso decorativa */}
              <div className="mt-4 h-1 w-full bg-gray-100 rounded-full overflow-hidden">
                <div 
                  className={`h-full bg-gradient-to-r ${bgGradient} rounded-full transition-all duration-500`}
                  style={{ width: `${Math.min(parseInt(value) * 10, 100)}%` }}
                />
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};

export const Home = () => {
  const { data: totalClientes, isLoading: loadingClientes } = useQuery({
    queryKey: ["total-clientes"],
    queryFn: async () => {
      const response = await clientRoutes.getAll();
      return response;
    },
  });

  const { data: totalFuncionarios, isLoading: loadingFuncionarios } = useQuery({
    queryKey: ["total-funcionarios"],
    queryFn: async () => {
      const response = await userRoutes.getAllUser();
      return response;
    },
  });

  const { data: totalProdutos, isLoading: loadingProdutos } = useQuery({
    queryKey: ["total-produtos"],
    queryFn: async () => {
      const response = await productRoutes.getAll();
      return response;
    },
  });

  const { data: totalEstoque, isLoading: loadingEstoque } = useQuery({
    queryKey: ["total-estoque"],
    queryFn: async () => {
      const response = await estoqueRoutes.getAll();
      return response;
    },
  });

  // Calcular algumas métricas adicionais (opcional)
  const clientesCount = totalClientes?.length || 0;
  const funcionariosCount = totalFuncionarios?.length || 0;
  const produtosCount = totalProdutos?.length || 0;
  const estoqueCount = totalEstoque?.length || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      {/* Header com saudação */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <div className="p-2 bg-gradient-to-r from-violet-500 to-purple-500 rounded-lg">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
            Dashboard
          </h1>
        </div>
        <p className="text-gray-600 ml-12">
          Bem-vindo ao sistema • Visão geral do seu negócio
        </p>
      </div>

      {/* Grid de Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total de Clientes"
          value={clientesCount.toString()}
          subtitle="Todos os clientes cadastrados"
          icon={<Users className="w-5 h-5 text-white" />}
          trend="up"
          trendValue="+12%"
          color="#B032E7"
          loading={loadingClientes}
        />

        <StatCard
          title="Total de Funcionários"
          value={funcionariosCount.toString()}
          subtitle="Todos que trabalham na empresa"
          icon={<Users2 className="w-5 h-5 text-white" />}
          trend="up"
          trendValue="+2"
          color="#3b82f6"
          loading={loadingFuncionarios}
        />

        <StatCard
          title="Total de Produtos"
          value={produtosCount.toString()}
          subtitle="Produtos cadastrados"
          icon={<ShoppingCart className="w-5 h-5 text-white" />}
          trend="up"
          trendValue="+7 este mês"
          color="#10b981"
          loading={loadingProdutos}
        />

        <StatCard
          title="Produtos em Estoque"
          value={estoqueCount.toString()}
          subtitle="Requer atenção imediata"
          icon={<Package className="w-5 h-5 text-white" />}
          trend="down"
          trendValue="-3"
          color="#f59e0b"
          loading={loadingEstoque}
        />
      </div>

      {/* Cards secundários para métricas adicionais */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-6">
        <Card className="border-0 shadow-sm bg-gradient-to-br from-white to-violet-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Taxa de Conversão</p>
                <p className="text-lg font-semibold text-gray-900">68%</p>
              </div>
              <div className="p-2 bg-violet-100 rounded-lg">
                <Target className="w-4 h-4 text-violet-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-gradient-to-br from-white to-blue-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Satisfação</p>
                <p className="text-lg font-semibold text-gray-900">4.8/5.0</p>
              </div>
              <div className="p-2 bg-blue-100 rounded-lg">
                <Star className="w-4 h-4 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-gradient-to-br from-white to-green-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Crescimento</p>
                <p className="text-lg font-semibold text-gray-900">+23%</p>
              </div>
              <div className="p-2 bg-green-100 rounded-lg">
                <TrendingUp className="w-4 h-4 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-gradient-to-br from-white to-orange-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Meta do Mês</p>
                <p className="text-lg font-semibold text-gray-900">75%</p>
              </div>
              <div className="p-2 bg-orange-100 rounded-lg">
                <Award className="w-4 h-4 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Rodapé com informações adicionais */}
      <div className="mt-8 text-center">
        <p className="text-xs text-gray-400">
          Última atualização: {new Date().toLocaleDateString("pt-AO")} às {new Date().toLocaleTimeString("pt-AO")}
        </p>
      </div>
    </div>
  );
};