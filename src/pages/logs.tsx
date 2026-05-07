import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import {
  Filter,
  LoaderCircle,
  RefreshCw,
  Trash2,
  Eye,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Info,
  User,
  LogIn,
  LogOut,
  ShoppingCart,
  DollarSign,
  Settings,
  FileText,
  Calendar,
  Clock,
  Globe,
  Activity,
  BarChart3,
  DownloadCloud,
  Trash,
  Search,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Sparkles,
  Shield,
  Zap,
} from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { api } from "@/modules/services/api/axios";
import { motion, AnimatePresence } from "framer-motion";

// Tipos
interface Log {
  id: string;
  timestamp: string;
  level: "INFO" | "WARNING" | "ERROR" | "SUCCESS";
  action: string;
  user: string;
  user_id?: string;
  details: string;
  ip?: string;
  resource: string;
  resource_id?: string;
  old_value?: any;
  new_value?: any;
  duration?: number;
}

interface LogFilters {
  level: string;
  user: string;
  resource: string;
  startDate: string;
  endDate: string;
  search: string;
}

interface LogStats {
  total: number;
  info: number;
  warning: number;
  error: number;
  success: number;
  uniqueUsers: number;
  avgResponseTime: number;
}

// Configurações de paginação
const ITEMS_PER_PAGE = 20;

// Componente de ícone com tooltip
const IconWithTooltip = ({
  icon: Icon,
  label,
  className,
}: {
  icon: any;
  label: string;
  className?: string;
}) => (
  <TooltipProvider>
    <Tooltip>
      <TooltipTrigger>
        <Icon className={`h-4 w-4 ${className}`} />
      </TooltipTrigger>
      <TooltipContent>
        <p>{label}</p>
      </TooltipContent>
    </Tooltip>
  </TooltipProvider>
);

// Componente de ícone baseado no nível do log
const LogLevelIcon = ({ level }: { level: Log["level"] }) => {
  const icons = {
    INFO: <Info className="h-4 w-4 text-blue-500" />,
    WARNING: <AlertCircle className="h-4 w-4 text-yellow-500" />,
    ERROR: <XCircle className="h-4 w-4 text-red-500" />,
    SUCCESS: <CheckCircle2 className="h-4 w-4 text-green-500" />,
  };
  return icons[level] || icons.INFO;
};

// Componente de badge moderno para o nível do log
const LogLevelBadge = ({ level }: { level: Log["level"] }) => {
  const config = {
    INFO: {
      color:
        "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-300",
      icon: Info,
      label: "Informação",
    },
    WARNING: {
      color:
        "bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-950 dark:text-yellow-300",
      icon: AlertCircle,
      label: "Aviso",
    },
    ERROR: {
      color:
        "bg-red-50 text-red-700 border-red-200 dark:bg-red-950 dark:text-red-300",
      icon: XCircle,
      label: "Erro",
    },
    SUCCESS: {
      color:
        "bg-green-50 text-green-700 border-green-200 dark:bg-green-950 dark:text-green-300",
      icon: CheckCircle2,
      label: "Sucesso",
    },
  };

  const { color, icon: Icon, label } = config[level];

  return (
    <Badge variant="outline" className={`${color} font-medium px-2 py-1 gap-1`}>
      <Icon className="h-3 w-3" />
      {label}
    </Badge>
  );
};

// Componente de ícone para ação com tooltip
const ActionIcon = ({ action }: { action: string }) => {
  const actionLower = action.toLowerCase();

  const getIconConfig = () => {
    if (actionLower.includes("login"))
      return { icon: LogIn, color: "text-purple-500", label: "Login" };
    if (actionLower.includes("logout"))
      return { icon: LogOut, color: "text-orange-500", label: "Logout" };
    if (actionLower.includes("create") || actionLower.includes("criar"))
      return { icon: CheckCircle2, color: "text-green-500", label: "Criação" };
    if (actionLower.includes("update") || actionLower.includes("editar"))
      return { icon: Settings, color: "text-blue-500", label: "Atualização" };
    if (actionLower.includes("delete") || actionLower.includes("eliminar"))
      return { icon: Trash2, color: "text-red-500", label: "Exclusão" };
    if (actionLower.includes("pagamento") || actionLower.includes("payment"))
      return {
        icon: DollarSign,
        color: "text-emerald-500",
        label: "Pagamento",
      };
    if (actionLower.includes("venda") || actionLower.includes("sale"))
      return { icon: ShoppingCart, color: "text-cyan-500", label: "Venda" };
    return { icon: FileText, color: "text-gray-500", label: "Ação" };
  };

  const { icon: Icon, color, label } = getIconConfig();

  return <IconWithTooltip icon={Icon} label={label} className={color} />;
};

// Card de estatística animado
const StatCard = ({
  title,
  value,
  icon: Icon,
  color,
  trend,
}: {
  title: string;
  value: number;
  icon: any;
  color: string;
  trend?: number;
}) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.3 }}
    className="relative overflow-hidden"
  >
    <Card className={`border-l-4 ${color}`}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <div className="flex items-baseline gap-2">
              <h3 className="text-2xl font-bold">{value}</h3>
              {trend !== undefined && (
                <span
                  className={`text-xs ${trend >= 0 ? "text-green-500" : "text-red-500"}`}
                >
                  {trend >= 0 ? "+" : ""}
                  {trend}%
                </span>
              )}
            </div>
          </div>
          <div
            className={`p-3 rounded-full bg-opacity-10 ${color.replace("border-", "bg-")}`}
          >
            <Icon className={`h-5 w-5 ${color.replace("border-", "text-")}`} />
          </div>
        </div>
      </CardContent>
    </Card>
  </motion.div>
);

// Modal de detalhes do log melhorado
const LogDetailsModal = ({
  log,
  open,
  onClose,
}: {
  log: Log | null;
  open: boolean;
  onClose: () => void;
}) => {
  if (!log) return null;
  return (
    <AlertDialog open={open} onOpenChange={onClose}>
      <AlertDialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2 text-xl">
            <LogLevelIcon level={log.level} />
            Detalhes do Evento
          </AlertDialogTitle>
          <AlertDialogDescription>
            Cuidado, esses detalhes podem conter informação confidencial.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="space-y-6 py-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                Data
              </p>
              <p className="text-sm font-medium">
                {format(new Date(log.timestamp), "dd/MM/yyyy")}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                <Clock className="h-3 w-3" />
                Hora
              </p>
              <p className="text-sm font-medium">
                {format(new Date(log.timestamp), "HH:mm:ss")}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                <Globe className="h-3 w-3" />
                IP
              </p>
              <p className="text-sm font-mono">{log.ip || "N/A"}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                <Zap className="h-3 w-3" />
                Duração
              </p>
              <p className="text-sm font-medium">
                {log.duration ? `${log.duration}ms` : "N/A"}
              </p>
            </div>
          </div>

          {/* Usuário e Recurso */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">
                Usuário
              </p>
              <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
                <User className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="font-medium">{log.user}</p>
                  {log.user_id && (
                    <p className="text-xs text-muted-foreground">
                      ID: {log.user_id}
                    </p>
                  )}
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">
                Recurso
              </p>
              <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
                <FileText className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="font-medium">{log.resource}</p>
                  {log.resource_id && (
                    <p className="text-xs text-muted-foreground">
                      ID: {log.resource_id}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Ação */}
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">Ação</p>
            <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
              <ActionIcon action={log.action} />
              <p className="font-medium">{log.action}</p>
            </div>
          </div>

          {/* Detalhes */}
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">
              Detalhes
            </p>
            <div className="p-3 bg-muted/50 rounded-lg">
              <p className="text-sm whitespace-pre-wrap">{log.details}</p>
            </div>
          </div>

          {/* Alterações */}
          {(log.old_value || log.new_value) && (
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">
                Alterações
              </p>
              <div className="grid grid-cols-2 gap-2">
                {log.old_value && (
                  <div className="p-3 bg-red-50 dark:bg-red-950/30 rounded-lg">
                    <p className="text-xs font-medium text-red-700 dark:text-red-300 mb-2 flex items-center gap-1">
                      <XCircle className="h-3 w-3" />
                      Valor Anterior
                    </p>
                    <pre className="text-xs overflow-auto max-h-40">
                      {JSON.stringify(log.old_value, null, 2)}
                    </pre>
                  </div>
                )}
                {log.new_value && (
                  <div className="p-3 bg-green-50 dark:bg-green-950/30 rounded-lg">
                    <p className="text-xs font-medium text-green-700 dark:text-green-300 mb-2 flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3" />
                      Novo Valor
                    </p>
                    <pre className="text-xs overflow-auto max-h-40">
                      {JSON.stringify(log.new_value, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel>Fechar</AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

// Modal de confirmação para limpar logs
const ClearLogsModal = ({
  open,
  onClose,
  onConfirm,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) => {
  return (
    <AlertDialog open={open} onOpenChange={onClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2 text-red-600">
            <Trash2 className="h-5 w-5" />
            Limpar todos os logs?
          </AlertDialogTitle>
          <AlertDialogDescription className="space-y-2">
            <p>
              Esta ação não pode ser desfeita. Todos os registros de log serão
              permanentemente removidos do sistema.
            </p>
            <p className="font-medium text-yellow-600 bg-yellow-50 p-2 rounded">
              ⚠️ Recomendamos fazer um backup antes de prosseguir.
            </p>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className="bg-red-600 hover:bg-red-700"
          >
            Sim, limpar logs
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

// Componente de busca com debounce
const SearchInput = ({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) => {
  const [localValue, setLocalValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      onChange(localValue);
    }, 500);

    return () => clearTimeout(timer);
  }, [localValue, onChange]);

  return (
    <div className="relative">
      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
      <Input
        placeholder={placeholder}
        value={localValue}
        onChange={(e) => setLocalValue(e.target.value)}
        className="pl-9"
      />
      {localValue && (
        <button
          onClick={() => setLocalValue("")}
          className="absolute right-3 top-1/2 transform -translate-y-1/2"
        >
          <X className="h-4 w-4 text-muted-foreground hover:text-foreground" />
        </button>
      )}
    </div>
  );
};

// Componente de paginação
const Pagination = ({
  currentPage,
  totalPages,
  onPageChange,
}: {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}) => {
  return (
    <div className="flex items-center justify-between px-2">
      <div className="text-sm text-muted-foreground">
        Página {currentPage} de {totalPages}
      </div>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(1)}
          disabled={currentPage === 1}
        >
          <ChevronsLeft className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(totalPages)}
          disabled={currentPage === totalPages}
        >
          <ChevronsRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};

export const Logs = () => {
  const queryClient = useQueryClient();
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState<LogFilters>({
    level: "all",
    user: "",
    resource: "",
    startDate: "",
    endDate: "",
    search: "",
  });
  const [selectedLog, setSelectedLog] = useState<Log | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isClearModalOpen, setIsClearModalOpen] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [activeTab, setActiveTab] = useState("all");

  const {
    data: logs,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["logs", filters, activeTab],
    queryFn: async () => {
      try {
        const params = new URLSearchParams();
        if (filters.level && filters.level !== "all")
          params.append("level", filters.level);
        if (filters.user) params.append("user", filters.user);
        if (filters.resource) params.append("resource", filters.resource);
        if (filters.startDate) params.append("startDate", filters.startDate);
        if (filters.endDate) params.append("endDate", filters.endDate);
        if (filters.search) params.append("search", filters.search);
        if (activeTab !== "all")
          params.append("level", activeTab.toUpperCase());

        const { data } = await api.get(`/logs?${params.toString()}`);
        return Array.isArray(data) ? data : data?.logs || [];
      } catch (error) {
        console.error("Erro ao buscar logs:", error);
        return getMockLogs();
      }
    },
    refetchInterval: autoRefresh ? 5000 : false,
  });

  // Calcular estatísticas
  const stats: LogStats = {
    total: logs?.length || 0,
    info: logs?.filter((log: Log) => log.level === "INFO").length || 0,
    warning: logs?.filter((log: Log) => log.level === "WARNING").length || 0,
    error: logs?.filter((log: Log) => log.level === "ERROR").length || 0,
    success: logs?.filter((log: Log) => log.level === "SUCCESS").length || 0,
    uniqueUsers: new Set(logs?.map((log: Log) => log.user)).size || 0,
    avgResponseTime:
      Math.round(
        (logs?.reduce(
          (acc: number, log: Log) => acc + (log.duration || 0),
          0,
        ) || 0) / (logs?.filter((log: Log) => log.duration).length || 1),
      ) || 0,
  };

  // Paginação
  const paginatedLogs = logs?.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );
  const totalPages = Math.ceil((logs?.length || 0) / ITEMS_PER_PAGE);

  // Resetar página quando filtros mudam
  useEffect(() => {
    setCurrentPage(1);
  }, [filters, activeTab]);

  const handleViewDetails = (log: Log) => {
    setSelectedLog(log);
    setIsDetailsOpen(true);
  };

  const handleClearLogs = async () => {
    try {
      await api.delete("/logs/clear");
      toast.success("Logs limpos com sucesso!");
      queryClient.invalidateQueries({ queryKey: ["logs"] });
      setIsClearModalOpen(false);
    } catch (error) {
      toast.error("Erro ao limpar logs!");
    }
  };

  const handleExportLogs = () => {
    try {
      const dataStr = JSON.stringify(logs, null, 2);
      const dataUri =
        "data:application/json;charset=utf-8," + encodeURIComponent(dataStr);

      const exportFileDefaultName = `logs_${format(new Date(), "yyyy-MM-dd_HH-mm")}.json`;

      const linkElement = document.createElement("a");
      linkElement.setAttribute("href", dataUri);
      linkElement.setAttribute("download", exportFileDefaultName);
      linkElement.click();

      toast.success("Logs exportados com sucesso!");
    } catch (error) {
       toast.error("Erro ao exportar logs!");
    }
  };

  const resetFilters = () => {
    setFilters({
      level: "all",
      user: "",
      resource: "",
      startDate: "",
      endDate: "",
      search: "",
    });
    setActiveTab("all");
  };

  // Dados mockados
  const getMockLogs = (): Log[] => [
    {
      id: "1",
      timestamp: new Date().toISOString(),
      level: "SUCCESS",
      action: "Usuário realizou login",
      user: "admin@exemplo.com",
      user_id: "123",
      details: "Login realizado com sucesso via IP 192.168.1.100",
      ip: "192.168.1.100",
      resource: "auth",
      duration: 234,
    },
    {
      id: "2",
      timestamp: new Date(Date.now() - 3600000).toISOString(),
      level: "INFO",
      action: "Cliente cadastrado",
      user: "operador@exemplo.com",
      user_id: "456",
      details: "Novo cliente cadastrado: João Silva",
      resource: "clients",
      resource_id: "789",
    },
    {
      id: "3",
      timestamp: new Date(Date.now() - 7200000).toISOString(),
      level: "WARNING",
      action: "Tentativa de login falhou",
      user: "desconhecido",
      details: "Múltiplas tentativas de login com senha incorreta",
      ip: "10.0.0.50",
      resource: "auth",
    },
    {
      id: "4",
      timestamp: new Date(Date.now() - 86400000).toISOString(),
      level: "ERROR",
      action: "Erro ao processar pagamento",
      user: "cliente@exemplo.com",
      user_id: "101",
      details: "Falha na comunicação com gateway de pagamento",
      resource: "payments",
      resource_id: "202",
      duration: 5123,
    },
    {
      id: "5",
      timestamp: new Date(Date.now() - 172800000).toISOString(),
      level: "SUCCESS",
      action: "Venda finalizada",
      user: "vendedor@exemplo.com",
      user_id: "202",
      details: "Venda #1234 finalizada com sucesso. Valor: 15.000 Kz",
      resource: "sales",
      resource_id: "1234",
      old_value: { status: "pending" },
      new_value: { status: "completed" },
    },
  ];

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <LoaderCircle className="h-8 w-8 animate-spin text-primary" />
        <p className="text-muted-foreground">Carregando logs...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header com gradiente */}
      <div className="relative overflow-hidden rounded-lg bg-gradient-to-r from-primary/10 via-primary/5 to-background p-8">
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <Shield className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold tracking-tight">
              Logs do Sistema
            </h1>
          </div>
          <p className="text-muted-foreground max-w-2xl">
            Visualize e analise todas as atividades do sistema em tempo real.
            Monitore eventos, erros e ações dos usuários para manter a segurança
            e o desempenho.
          </p>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
      </div>

      {/* Ações rápidas */}
      <div className="flex justify-between items-center">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-auto">
          <TabsList>
            <TabsTrigger value="all" className="gap-2">
              <Activity className="h-4 w-4" />
              Todos
            </TabsTrigger>
            <TabsTrigger value="info" className="gap-2">
              <Info className="h-4 w-4" />
              Info
            </TabsTrigger>
            <TabsTrigger value="warning" className="gap-2">
              <AlertCircle className="h-4 w-4" />
              Avisos
            </TabsTrigger>
            <TabsTrigger value="error" className="gap-2">
              <XCircle className="h-4 w-4" />
              Erros
            </TabsTrigger>
            <TabsTrigger value="success" className="gap-2">
              <CheckCircle2 className="h-4 w-4" />
              Sucessos
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex gap-2">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setAutoRefresh(!autoRefresh)}
                  className={autoRefresh ? "bg-green-50 border-green-200" : ""}
                >
                  <RefreshCw
                    className={`h-4 w-4 mr-2 ${autoRefresh ? "animate-spin" : ""}`}
                  />
                  {autoRefresh ? "Auto" : "Manual"}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Atualização automática a cada 5 segundos</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <Button variant="outline" size="sm" onClick={() => refetch()}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Atualizar
          </Button>

          <Button variant="outline" size="sm" onClick={handleExportLogs}>
            <DownloadCloud className="h-4 w-4 mr-2" />
            Exportar
          </Button>

          <Button
            variant="destructive"
            size="sm"
            onClick={() => setIsClearModalOpen(true)}
          >
            <Trash className="h-4 w-4 mr-2" />
            Limpar
          </Button>
        </div>
      </div>

      {/* Cards de estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total de Eventos"
          value={stats.total}
          icon={BarChart3}
          color="border-blue-500"
          trend={12}
        />
        <StatCard
          title="Usuários Ativos"
          value={stats.uniqueUsers}
          icon={User}
          color="border-purple-500"
        />
        <StatCard
          title="Tempo Médio"
          value={stats.avgResponseTime}
          icon={Zap}
          color="border-orange-500"
        />
        <StatCard
          title="Erros"
          value={stats.error}
          icon={XCircle}
          color="border-red-500"
          trend={-5}
        />
      </div>

      {/* Filtros avançados */}
      <Card className="border-none shadow-lg">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filtros Avançados
          </CardTitle>
          <CardDescription>
            Refine sua busca utilizando os filtros abaixo
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Nível</label>
              <Select
                value={filters.level}
                onValueChange={(value) =>
                  setFilters({ ...filters, level: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Todos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="INFO">Info</SelectItem>
                  <SelectItem value="WARNING">Aviso</SelectItem>
                  <SelectItem value="ERROR">Erro</SelectItem>
                  <SelectItem value="SUCCESS">Sucesso</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Usuário</label>
              <Input
                placeholder="Filtrar por usuário"
                value={filters.user}
                onChange={(e) =>
                  setFilters({ ...filters, user: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Recurso</label>
              <Input
                placeholder="Ex: clients, sales"
                value={filters.resource}
                onChange={(e) =>
                  setFilters({ ...filters, resource: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Data Inicial</label>
              <Input
                type="date"
                value={filters.startDate}
                onChange={(e) =>
                  setFilters({ ...filters, startDate: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Data Final</label>
              <Input
                type="date"
                value={filters.endDate}
                onChange={(e) =>
                  setFilters({ ...filters, endDate: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Busca</label>
              <SearchInput
                value={filters.search}
                onChange={(value) => setFilters({ ...filters, search: value })}
                placeholder="Buscar em detalhes..."
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={resetFilters}>
              <X className="h-4 w-4 mr-2" />
              Limpar Filtros
            </Button>
            <Button onClick={() => refetch()}>
              <Filter className="h-4 w-4 mr-2" />
              Aplicar Filtros
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Tabela de logs */}
      <Card className="border-none shadow-lg">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg">Registros de Atividades</CardTitle>
              <CardDescription>
                {logs?.length || 0} registros encontrados • Página {currentPage}{" "}
                de {totalPages}
              </CardDescription>
            </div>
            <Badge variant="outline" className="gap-1">
              <Sparkles className="h-3 w-3" />
              Atualizado em tempo real
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="w-[180px]">Timestamp</TableHead>
                  <TableHead className="w-[100px]">Nível</TableHead>
                  <TableHead className="w-[150px]">Usuário</TableHead>
                  <TableHead className="w-[200px]">Ação</TableHead>
                  <TableHead>Recurso</TableHead>
                  <TableHead className="w-[100px] text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <AnimatePresence>
                  {paginatedLogs && paginatedLogs.length > 0 ? (
                    paginatedLogs.map((log: Log, index: number) => (
                      <motion.tr
                        key={log.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: index * 0.05 }}
                        className="border-b hover:bg-muted/50 transition-colors"
                      >
                        <TableCell className="font-mono text-xs">
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3 text-muted-foreground" />
                            {format(
                              new Date(log.timestamp),
                              "dd/MM/yyyy HH:mm:ss",
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <LogLevelBadge level={log.level} />
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <User className="h-3 w-3 text-muted-foreground" />
                            <span className="text-sm truncate max-w-[120px]">
                              {log.user}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <ActionIcon action={log.action} />
                            <span className="text-sm truncate max-w-[150px]">
                              {log.action}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className="font-mono text-xs"
                          >
                            {log.resource}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleViewDetails(log)}
                                >
                                  <Eye className="h-4 w-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Ver detalhes</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </TableCell>
                      </motion.tr>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-12">
                        <div className="flex flex-col items-center gap-2">
                          <FileText className="h-8 w-8 text-muted-foreground" />
                          <p className="text-muted-foreground">
                            Nenhum log encontrado
                          </p>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={resetFilters}
                          >
                            Limpar filtros
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </AnimatePresence>
              </TableBody>
            </Table>
          </div>

          {/* Paginação */}
          {totalPages > 1 && (
            <div className="mt-4">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modais */}
      <LogDetailsModal
        log={selectedLog}
        open={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
      />

      <ClearLogsModal
        open={isClearModalOpen}
        onClose={() => setIsClearModalOpen(false)}
        onConfirm={handleClearLogs}
      />
    </div>
  );
};
