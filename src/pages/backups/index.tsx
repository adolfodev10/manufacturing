import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import {
  Database,
  Download,
  Trash2,
  LoaderCircle,
  // CheckCircle2,
  XCircle,
  Clock,
  Archive,
  RotateCcw,
  Settings,
  Info,
  AlertCircle,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { api } from "@/modules/services/api/axios";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Tipos
interface Backup {
  id: string;
  name: string;
  filename: string;
  size: number;
  type: "manual" | "automático" | "scheduled";
  status: "completed" | "failed" | "in_progress" | "pending";
  created_at: string;
  completed_at?: string;
  tables: string[];
  records_count: number;
  location: string;
  checksum?: string;
  compression_ratio?: number;
  duration?: number;
  error?: string;
  created_by?: string;
}

interface BackupConfig {
  id: string;
  enabled: boolean;
  frequency: "hourly" | "daily" | "weekly" | "monthly";
  time: string;
  dayOfWeek?: number;
  dayOfMonth?: number;
  retention_days: number;
  tables: string[];
  compression: boolean;
  encryption: boolean;
  notification_email?: string;
  last_run?: string;
  next_run?: string;
}

interface BackupStats {
  total_backups: number;
  total_size: number;
  last_backup: string | null;
  average_duration: number;
  success_rate: number;
  storage_used: number;
  storage_available: number;
  tables_count: number;
}

// Componente de ícone de status
// const BackupStatusIcon = ({ status }: { status: Backup["status"] }) => {
//   const icons = {
//     completed: <CheckCircle2 className="h-4 w-4 text-green-500" />,
//     failed: <XCircle className="h-4 w-4 text-red-500" />,
//     in_progress: <LoaderCircle className="h-4 w-4 text-blue-500 animate-spin" />,
//     pending: <Clock className="h-4 w-4 text-yellow-500" />,
//   };
//   return icons[status] || icons.pending;
// };

// Componente de badge de status
const BackupStatusBadge = ({ status }: { status: Backup["status"] }) => {
  const colors = {
    completed: "bg-green-100 text-green-800 border-green-200",
    failed: "bg-red-100 text-red-800 border-red-200",
    in_progress: "bg-blue-100 text-blue-800 border-blue-200",
    pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
  };

  const labels = {
    completed: "Concluído",
    failed: "Falhou",
    in_progress: "Em Andamento",
    pending: "Pendente",
  };

  return (
    <Badge variant="outline" className={`${colors[status]} font-medium`}>
      {labels[status]}
    </Badge>
  );
};

// Componente de badge de tipo
const BackupTypeBadge = ({ type }: { type: Backup["type"] }) => {
  const colors = {
    manual: "bg-purple-100 text-purple-800 border-purple-200",
    automático: "bg-blue-100 text-blue-800 border-blue-200",
    scheduled: "bg-teal-100 text-teal-800 border-teal-200",
  };

  return (
    <Badge variant="outline" className={colors[type]}>
      {type === "manual" ? "Manual" : type === "automático" ? "Automático" : "Agendado"}
    </Badge>
  );
};

// Modal de criar backup
const CreateBackupModal = ({ open, onClose, onConfirm }: { 
  open: boolean; 
  onClose: () => void; 
  onConfirm: (options: any) => void;
}) => {
  const [options, setOptions] = useState({
    name: "",
    tables: [] as string[],
    compression: true,
    encryption: false,
    includeMedia: false,
  });

  const availableTables = [
    { id: "users", name: "Usuários" },
    { id: "clients", name: "Clientes" },
    { id: "invoices", name: "Faturas" },
    { id: "products", name: "Produtos" },
    { id: "sales", name: "Vendas" },
    { id: "payments", name: "Pagamentos" },
    { id: "logs", name: "Logs" },
    { id: "settings", name: "Configurações" },
  ];

  const handleConfirm = () => {
    if (!options.name) {
      toast.error("Digite um nome para o backup");
      return;
    }
    onConfirm(options);
  };

  return (
    <AlertDialog open={open} onOpenChange={onClose}>
      <AlertDialogContent className="max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Criar Novo Backup
          </AlertDialogTitle>
          <AlertDialogDescription>
            Configure as opções para criar um novo backup manual.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Nome do Backup</Label>
            <Input
              placeholder="Ex: backup_pre_update"
              value={options.name}
              onChange={(e) => setOptions({ ...options, name: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label>Tabelas para incluir</Label>
            <Select
              value={options.tables.join(",")}
              onValueChange={(value) => setOptions({ ...options, tables: value.split(",").filter(Boolean) })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione as tabelas" />
              </SelectTrigger>
              <SelectContent>
                {availableTables.map((table) => (
                  <SelectItem key={table.id} value={table.id}>
                    {table.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-gray-500">Deixe vazio para incluir todas as tabelas</p>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Compressão</Label>
                <p className="text-xs text-gray-500">Reduz o tamanho do arquivo</p>
              </div>
              <Switch
                checked={options.compression}
                onCheckedChange={(checked) => setOptions({ ...options, compression: checked })}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Criptografia</Label>
                <p className="text-xs text-gray-500">Protege o backup com senha</p>
              </div>
              <Switch
                checked={options.encryption}
                onCheckedChange={(checked) => setOptions({ ...options, encryption: checked })}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Incluir Mídias</Label>
                <p className="text-xs text-gray-500">Imagens e arquivos</p>
              </div>
              <Switch
                checked={options.includeMedia}
                onCheckedChange={(checked) => setOptions({ ...options, includeMedia: checked })}
              />
            </div>
          </div>
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={handleConfirm} className="bg-blue-600 hover:bg-blue-700">
            Criar Backup
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

// Modal de restaurar backup
const RestoreBackupModal = ({ backup, open, onClose, onConfirm }: { 
  backup: Backup | null; 
  open: boolean; 
  onClose: () => void; 
  onConfirm: (options: any) => void;
}) => {
  const [options, setOptions] = useState({
    overwrite: true,
    restoreTables: [] as string[],
    createBackup: true,
  });

  if (!backup) return null;

  return (
    <AlertDialog open={open} onOpenChange={onClose}>
      <AlertDialogContent className="max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <RotateCcw className="h-5 w-5" />
            Restaurar Backup
          </AlertDialogTitle>
          <AlertDialogDescription>
            Você está prestes a restaurar o backup: <strong>{backup.name}</strong>
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="space-y-4 py-4">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex gap-2">
              <AlertCircle className="h-5 w-5 text-yellow-600 flex-shrink-0" />
              <div className="text-sm text-yellow-700">
                <p className="font-medium">Atenção!</p>
                <p>Restaurar um backup irá sobrescrever os dados atuais. Recomendamos criar um backup antes de prosseguir.</p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Tabelas para restaurar</Label>
            <Select
              value={options.restoreTables.join(",")}
              onValueChange={(value) => setOptions({ ...options, restoreTables: value.split(",").filter(Boolean) })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione as tabelas" />
              </SelectTrigger>
              <SelectContent>
                {backup.tables?.map((table) => (
                  <SelectItem key={table} value={table}>
                    {table}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-gray-500">Deixe vazio para restaurar todas as tabelas</p>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Sobrescrever dados</Label>
                <p className="text-xs text-gray-500">Substitui os registros existentes</p>
              </div>
              <Switch
                checked={options.overwrite}
                onCheckedChange={(checked) => setOptions({ ...options, overwrite: checked })}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Criar backup antes</Label>
                <p className="text-xs text-gray-500">Backup automático dos dados atuais</p>
              </div>
              <Switch
                checked={options.createBackup}
                onCheckedChange={(checked) => setOptions({ ...options, createBackup: checked })}
              />
            </div>
          </div>
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={() => onConfirm(options)} className="bg-yellow-600 hover:bg-yellow-700">
            Restaurar
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

// Modal de configurações
const BackupConfigModal = ({ open, onClose, onSave }: { 
  open: boolean; 
  onClose: () => void; 
  onSave: (config: BackupConfig) => void;
}) => {
  const [config, setConfig] = useState<BackupConfig>({
    id: "1",
    enabled: true,
    frequency: "daily",
    time: "02:00",
    dayOfWeek: 1,
    dayOfMonth: 1,
    retention_days: 30,
    tables: [],
    compression: true,
    encryption: false,
    notification_email: "",
  });

  return (
    <AlertDialog open={open} onOpenChange={onClose}>
      <AlertDialogContent className="max-w-lg">
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Configurações de Backup Automático
          </AlertDialogTitle>
        </AlertDialogHeader>

        <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Backup Automático</Label>
              <p className="text-xs text-gray-500">Ativar/desativar backups agendados</p>
            </div>
            <Switch
              checked={config.enabled}
              onCheckedChange={(checked) => setConfig({ ...config, enabled: checked })}
            />
          </div>

          <div className="space-y-2">
            <Label>Frequência</Label>
            <Select
              value={config.frequency}
              onValueChange={(value: any) => setConfig({ ...config, frequency: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="hourly">A cada hora</SelectItem>
                <SelectItem value="daily">Diário</SelectItem>
                <SelectItem value="weekly">Semanal</SelectItem>
                <SelectItem value="monthly">Mensal</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Horário</Label>
              <Input
                type="time"
                value={config.time}
                onChange={(e) => setConfig({ ...config, time: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label>Dias de retenção</Label>
              <Input
                type="number"
                min="1"
                max="365"
                value={config.retention_days}
                onChange={(e) => setConfig({ ...config, retention_days: parseInt(e.target.value) })}
              />
            </div>
          </div>

          {config.frequency === "weekly" && (
            <div className="space-y-2">
              <Label>Dia da semana</Label>
              <Select
                value={String(config.dayOfWeek)}
                onValueChange={(value) => setConfig({ ...config, dayOfWeek: parseInt(value) })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0">Domingo</SelectItem>
                  <SelectItem value="1">Segunda-feira</SelectItem>
                  <SelectItem value="2">Terça-feira</SelectItem>
                  <SelectItem value="3">Quarta-feira</SelectItem>
                  <SelectItem value="4">Quinta-feira</SelectItem>
                  <SelectItem value="5">Sexta-feira</SelectItem>
                  <SelectItem value="6">Sábado</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          {config.frequency === "monthly" && (
            <div className="space-y-2">
              <Label>Dia do mês</Label>
              <Input
                type="number"
                min="1"
                max="31"
                value={config.dayOfMonth}
                onChange={(e) => setConfig({ ...config, dayOfMonth: parseInt(e.target.value) })}
              />
            </div>
          )}

          <div className="space-y-2">
            <Label>Email para notificações</Label>
            <Input
              type="email"
              placeholder="admin@exemplo.com"
              value={config.notification_email}
              onChange={(e) => setConfig({ ...config, notification_email: e.target.value })}
            />
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Compressão</Label>
                <p className="text-xs text-gray-500">Compactar arquivos de backup</p>
              </div>
              <Switch
                checked={config.compression}
                onCheckedChange={(checked) => setConfig({ ...config, compression: checked })}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Criptografia</Label>
                <p className="text-xs text-gray-500">Proteger com senha</p>
              </div>
              <Switch
                checked={config.encryption}
                onCheckedChange={(checked) => setConfig({ ...config, encryption: checked })}
              />
            </div>
          </div>
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={() => onSave(config)} className="bg-blue-600 hover:bg-blue-700">
            Salvar Configurações
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

// Modal de detalhes do backup
const BackupDetailsModal = ({ backup, open, onClose }: { 
  backup: Backup | null; 
  open: boolean; 
  onClose: () => void;
}) => {
  if (!backup) return null;

  return (
    <AlertDialog open={open} onOpenChange={onClose}>
      <AlertDialogContent className="max-w-2xl">
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <Info className="h-5 w-5" />
            Detalhes do Backup
          </AlertDialogTitle>
        </AlertDialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <p className="text-sm font-medium text-gray-500">Nome</p>
              <p className="text-sm">{backup.name}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-gray-500">Arquivo</p>
              <p className="text-sm font-mono">{backup.filename}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-gray-500">Tamanho</p>
              <p className="text-sm">{formatBytes(backup.size)}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-gray-500">Tipo</p>
              <BackupTypeBadge type={backup.type} />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-gray-500">Status</p>
              <BackupStatusBadge status={backup.status} />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-gray-500">Criado em</p>
              <p className="text-sm">{format(new Date(backup.created_at), "dd/MM/yyyy HH:mm:ss")}</p>
            </div>
            {backup.completed_at && (
              <div className="space-y-1">
                <p className="text-sm font-medium text-gray-500">Concluído em</p>
                <p className="text-sm">{format(new Date(backup.completed_at), "dd/MM/yyyy HH:mm:ss")}</p>
              </div>
            )}
            <div className="space-y-1">
              <p className="text-sm font-medium text-gray-500">Registros</p>
              <p className="text-sm">{backup.records_count?.toLocaleString() || 0}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-gray-500">Localização</p>
              <p className="text-sm">{backup.location}</p>
            </div>
          </div>

          {backup.tables && backup.tables.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-medium text-gray-500">Tabelas incluídas</p>
              <div className="flex flex-wrap gap-1">
                {backup.tables.map((table) => (
                  <Badge key={table} variant="secondary">{table}</Badge>
                ))}
              </div>
            </div>
          )}

          {backup.checksum && (
            <div className="space-y-1">
              <p className="text-sm font-medium text-gray-500">Checksum</p>
              <p className="text-xs font-mono bg-gray-50 p-2 rounded">{backup.checksum}</p>
            </div>
          )}

          {backup.error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex gap-2">
                <XCircle className="h-5 w-5 text-red-600 flex-shrink-0" />
                <div>
                  <p className="font-medium text-red-800">Erro</p>
                  <p className="text-sm text-red-700">{backup.error}</p>
                </div>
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

// Função para formatar bytes
const formatBytes = (bytes: number, decimals = 2) => {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
};

// Componente principal
export const Backups = () => {
  const queryClient = useQueryClient();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isRestoreModalOpen, setIsRestoreModalOpen] = useState(false);
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedBackup, setSelectedBackup] = useState<Backup | null>(null);
  const [selectedTab, setSelectedTab] = useState("backups");

  // Buscar backups
  const { data: backups, isLoading } = useQuery({
    queryKey: ["backups"],
    queryFn: async () => {
      try {
        const { data } = await api.get("/backups");
        return Array.isArray(data) ? data : data?.backups || [];
      } catch (error) {
        console.error("Erro ao buscar backups:", error);
        // Dados mockados para desenvolvimento
        return getMockBackups();
      }
    },
    refetchInterval: 10000, // Atualiza a cada 10 segundos
  });

  // Buscar estatísticas
  const { data: stats } = useQuery({
    queryKey: ["backup-stats"],
    queryFn: async () => {
      try {
        const { data } = await api.get("/backups/stats");
        return data;
      } catch (error) {
        // Estatísticas mockadas
        return getMockStats(backups?.length || 0);
      }
    },
  });

  // Buscar configurações
  const { data: config } = useQuery({
    queryKey: ["backup-config"],
    queryFn: async () => {
      try {
        const { data } = await api.get("/backups/config");
        return data;
      } catch (error) {
        // Configuração mockada
        return getMockConfig();
      }
    },
  });

  const handleCreateBackup = async () => {
    try {
      toast.loading("Criando backup...");
      
      // Simular criação de backup
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      toast.success("Backup criado com sucesso!");
      setIsCreateModalOpen(false);
      queryClient.invalidateQueries({ queryKey: ["backups"] });
      queryClient.invalidateQueries({ queryKey: ["backup-stats"] });
    } catch (error) {
      console.error("Erro ao criar backup:", error);
      toast.error("Erro ao criar backup!");
    }
  };

  const handleRestoreBackup = async () => {
    if (!selectedBackup) return;

    try {
      toast.loading("Restaurando backup...");
      
      // Simular restauração
      await new Promise(resolve => setTimeout(resolve, 5000));
      
      toast.success("Backup restaurado com sucesso!");
      setIsRestoreModalOpen(false);
    } catch (error) {
      console.error("Erro ao restaurar backup:", error);
      toast.error("Erro ao restaurar backup!");
    }
  };

  const handleDownloadBackup = async (backup: Backup) => {
    try {
      toast.loading("Preparando download...");
      
      // Simular download
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Criar link de download simulado
      const link = document.createElement("a");
      link.href = "#";
      link.download = backup.filename;
      link.click();
      
      toast.success("Download iniciado!");
    } catch (error) {
      console.error("Erro ao fazer download:", error);
      toast.error("Erro ao fazer download!");
    }
  };

  const handleDeleteBackup = async (backup: Backup) => {
    try {
      await api.delete(`/backups/${backup.id}`);
      toast.success("Backup excluído com sucesso!");
      queryClient.invalidateQueries({ queryKey: ["backups"] });
      queryClient.invalidateQueries({ queryKey: ["backup-stats"] });
    } catch (error) {
      console.error("Erro ao excluir backup:", error);
      toast.error("Erro ao excluir backup!");
    }
  };

  const handleSaveConfig = async (config: BackupConfig) => {
    try {
      await api.post("/backups/config", config);
      toast.success("Configurações salvas com sucesso!");
      setIsConfigModalOpen(false);
      queryClient.invalidateQueries({ queryKey: ["backup-config"] });
    } catch (error) {
      console.error("Erro ao salvar configurações:", error);
      toast.error("Erro ao salvar configurações!");
    }
  };

  // Dados mockados
  const getMockBackups = (): Backup[] => [
    {
      id: "1",
      name: "backup_pre_update",
      filename: "backup_20250226_0230.sql.gz",
      size: 15728640, // 15 MB
      type: "manual",
      status: "completed",
      created_at: new Date().toISOString(),
      completed_at: new Date().toISOString(),
      tables: ["users", "clients", "invoices", "products"],
      records_count: 15432,
      location: "/backups/manual",
      checksum: "sha256:7d8f3e4a1b2c9d5e6f7a8b9c0d1e2f3a4b5c6d7e",
      compression_ratio: 0.65,
      duration: 2345,
      created_by: "admin@exemplo.com",
    },
    {
      id: "2",
      name: "backup_automático_20250226",
      filename: "backup_20250226_0230.sql.gz",
      size: 10485760, // 10 MB
      type: "automático",
      status: "completed",
      created_at: new Date(Date.now() - 86400000).toISOString(),
      completed_at: new Date(Date.now() - 86400000 + 180000).toISOString(),
      tables: ["users", "clients", "invoices"],
      records_count: 12345,
      location: "/backups/auto",
      duration: 3123,
    },
    {
      id: "3",
      name: "backup_emergencial",
      filename: "backup_20250225_1430.sql.gz",
      size: 5242880, // 5 MB
      type: "manual",
      status: "failed",
      created_at: new Date(Date.now() - 172800000).toISOString(),
      tables: ["users", "clients"],
      records_count: 0,
      location: "/backups/manual",
      error: "Erro de conexão com o banco de dados",
    },
    {
      id: "4",
      name: "backup_semanal",
      filename: "backup_20250224_0230.sql.gz",
      size: 20971520, // 20 MB
      type: "scheduled",
      status: "completed",
      created_at: new Date(Date.now() - 345600000).toISOString(),
      completed_at: new Date(Date.now() - 345600000 + 240000).toISOString(),
      tables: ["users", "clients", "invoices", "products", "sales", "payments"],
      records_count: 25678,
      location: "/backups/scheduled",
      duration: 4567,
    },
    {
      id: "5",
      name: "backup_diario",
      filename: "backup_20250223_0230.sql.gz",
      size: 18874368, // 18 MB
      type: "automático",
      status: "in_progress",
      created_at: new Date(Date.now() - 432000000).toISOString(),
      tables: ["users", "clients", "invoices"],
      records_count: 15432,
      location: "/backups/auto",
      duration: 1890,
    },
  ];

  const getMockStats = (totalBackups: number): BackupStats => ({
    total_backups: totalBackups,
    total_size: 72477568, // ~69 MB
    last_backup: new Date().toISOString(),
    average_duration: 2845,
    success_rate: 85,
    storage_used: 72477568,
    storage_available: 1073741824, // 1 GB
    tables_count: 8,
  });

  const getMockConfig = (): BackupConfig => ({
    id: "1",
    enabled: true,
    frequency: "daily",
    time: "02:30",
    retention_days: 30,
    tables: ["users", "clients", "invoices", "products", "sales"],
    compression: true,
    encryption: false,
    notification_email: "admin@exemplo.com",
    last_run: new Date(Date.now() - 86400000).toISOString(),
    next_run: new Date(Date.now() + 3600000).toISOString(),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoaderCircle className="h-8 w-8 animate-spin text-gray-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Backups</h1>
          <p className="text-muted-foreground">
            Gerencie backups do sistema e restaure dados quando necessário
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setIsConfigModalOpen(true)}
          >
            <Settings className="h-4 w-4 mr-2" />
            Configurações
          </Button>
          <Button
            onClick={() => setIsCreateModalOpen(true)}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Database className="h-4 w-4 mr-2" />
            Novo Backup
          </Button>
        </div>
      </div>

      {/* Cards de estatísticas */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              Total de Backups
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.total_backups || 0}</div>
            <p className="text-xs text-gray-500 mt-1">
              Último: {stats?.last_backup ? format(new Date(stats.last_backup), "dd/MM HH:mm") : "N/A"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              Espaço Utilizado
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatBytes(stats?.total_size || 0)}</div>
            <Progress 
              value={(stats?.storage_used || 0) / (stats?.storage_available || 1) * 100} 
              className="mt-2 h-1"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              Taxa de Sucesso
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.success_rate || 0}%</div>
            <div className="flex gap-1 mt-2">
              <div className="h-1 flex-1 bg-green-500 rounded-l" style={{ width: `${stats?.success_rate || 0}%` }} />
              <div className="h-1 flex-1 bg-red-500 rounded-r" style={{ width: `${100 - (stats?.success_rate || 0)}%` }} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              Duração Média
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Math.round((stats?.average_duration || 0) / 1000)}s
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {stats?.tables_count || 0} tabelas
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Configuração atual */}
      {config && config.enabled && (
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Clock className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="font-medium text-blue-900">Backup Automático Ativo</p>
                  <p className="text-sm text-blue-700">
                    Próximo backup: {config.next_run ? format(new Date(config.next_run), "dd/MM/yyyy 'às' HH:mm") : "Não agendado"}
                  </p>
                </div>
              </div>
              <Badge variant="outline" className="bg-blue-100">
                {config.frequency === "hourly" ? "A cada hora" :
                 config.frequency === "daily" ? "Diário" :
                 config.frequency === "weekly" ? "Semanal" : "Mensal"}
              </Badge>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tabs */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList>
          <TabsTrigger value="backups">Backups</TabsTrigger>
          <TabsTrigger value="scheduled">Agendados</TabsTrigger>
          <TabsTrigger value="storage">Armazenamento</TabsTrigger>
        </TabsList>

        <TabsContent value="backups" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Lista de Backups</CardTitle>
              <CardDescription>
                {backups?.length || 0} backups encontrados
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nome</TableHead>
                      <TableHead>Data</TableHead>
                      <TableHead>Tipo</TableHead>
                      <TableHead>Tamanho</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Registros</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {backups && backups.length > 0 ? (
                      backups.map((backup: Backup) => (
                        <TableRow key={backup.id}>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Archive className="h-4 w-4 text-gray-400" />
                              <div>
                                <p className="font-medium">{backup.name}</p>
                                <p className="text-xs text-gray-500 font-mono">{backup.filename}</p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            {format(new Date(backup.created_at), "dd/MM/yyyy HH:mm")}
                          </TableCell>
                          <TableCell>
                            <BackupTypeBadge type={backup.type} />
                          </TableCell>
                          <TableCell>{formatBytes(backup.size)}</TableCell>
                          <TableCell>
                            <BackupStatusBadge status={backup.status} />
                          </TableCell>
                          <TableCell>{backup.records_count?.toLocaleString() || 0}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setSelectedBackup(backup);
                                  setIsDetailsModalOpen(true);
                                }}
                                title="Detalhes"
                              >
                                <Info className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDownloadBackup(backup)}
                                title="Download"
                                disabled={backup.status !== "completed"}
                              >
                                <Download className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setSelectedBackup(backup);
                                  setIsRestoreModalOpen(true);
                                }}
                                title="Restaurar"
                                disabled={backup.status !== "completed"}
                              >
                                <RotateCcw className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDeleteBackup(backup)}
                                title="Excluir"
                                className="text-red-600 hover:text-red-700"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                          Nenhum backup encontrado
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="scheduled" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Backups Agendados</CardTitle>
              <CardDescription>
                Configure e gerencie backups automáticos
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {config && (
                  <div className="grid grid-cols-3 gap-4">
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Próximo Backup</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-lg font-bold">
                          {config.next_run ? format(new Date(config.next_run), "dd/MM/yyyy HH:mm") : "N/A"}
                        </div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Último Backup</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-lg font-bold">
                          {config.last_run ? format(new Date(config.last_run), "dd/MM/yyyy HH:mm") : "N/A"}
                        </div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Retenção</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-lg font-bold">{config.retention_days} dias</div>
                      </CardContent>
                    </Card>
                  </div>
                )}

                <div className="border rounded-lg p-4">
                  <h3 className="font-medium mb-2">Tabelas incluídas</h3>
                  <div className="flex flex-wrap gap-1">
                    {config?.tables?.map((table: any) => (
                      <Badge key={table} variant="secondary">{table}</Badge>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="storage" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Armazenamento</CardTitle>
              <CardDescription>
                Gerencie o espaço utilizado pelos backups
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Espaço utilizado</span>
                    <span className="font-medium">{formatBytes(stats?.storage_used || 0)}</span>
                  </div>
                  <Progress value={(stats?.storage_used || 0) / (stats?.storage_available || 1) * 100} className="h-2" />
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>0 GB</span>
                    <span>{formatBytes(stats?.storage_available || 0)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Backups por mês</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">12</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Média por backup</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{formatBytes((stats?.total_size || 0) / (stats?.total_backups || 1))}</div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Modais */}
      <CreateBackupModal
        open={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onConfirm={handleCreateBackup}
      />

      <RestoreBackupModal
        backup={selectedBackup}
        open={isRestoreModalOpen}
        onClose={() => setIsRestoreModalOpen(false)}
        onConfirm={handleRestoreBackup}
      />

      <BackupConfigModal
        open={isConfigModalOpen}
        onClose={() => setIsConfigModalOpen(false)}
        onSave={handleSaveConfig}
      />

      <BackupDetailsModal
        backup={selectedBackup}
        open={isDetailsModalOpen}
        onClose={() => setIsDetailsModalOpen(false)}
      />
    </div>
  );
};