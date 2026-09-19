import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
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
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Globe,
  Bell,
  Mail,
  HardDrive,
  Palette,
  FileText,
  Users,
  Building,
  Phone,
  Lock,
  Key,
  Eye,
  EyeOff,
  Download,
  RefreshCw,
  Save,
  LoaderCircle,
  Server,
  Fingerprint,
  ShieldCheck,
  ScrollText,
  QrCode,
  BadgeCheck,
  Link2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { configuracoesRoutes } from "@/modules/services/api/configuracoes";
import { useMutation } from "@tanstack/react-query";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/modules/services/api/axios";

interface ConfiguracaoGeral {
  nome_empresa: string;
  nif: string;
  endereco: string;
  cidade: string;
  pais: string;
  telefone: string;
  email: string;
  website: string;
  logo_url?: string;
  timezone: string;
  data_formato: string;
  moeda: string;
  idioma: string;
}

interface ConfiguracaoFiscal {
  regime: string;
  tax_rate: number;
  invoice_prefix: string;
  invoice_series: string;
  invoice_next_number: number;
  receipt_prefix: string;
  receipt_series: string;
  receipt_next_number: number;
  vat_number: string;
  company_type: string;
  economic_activity: string;
  certificate_number?: string;
  software_certificate?: string;

  rsa_private_key?: string;
  rsa_public_key?: string;
  hash_chain_enabled: boolean;
  hash_algorithm: string;
  agt_webservice_url: string;
  agt_api_key: string;
  agt_sync_enabled: boolean;
  invoice_immutability: boolean;
  invoice_footer_text: string;
  tax_rates: { id: string; name: string; rate: number; is_default: boolean }[];
}

interface ConfiguracaoNotificacao {
  email_enabled: boolean;
  email_smtp_host: string;
  email_smtp_port: number;
  email_smtp_secure: boolean;
  email_smtp_user: string;
  email_smtp_pass: string;
  email_from: string;
  email_from_name: string;

  sms_enabled: boolean;
  sms_provider: string;
  sms_api_key: string;
  sms_api_secret: string;
  sms_sender: string;

  push_enabled: boolean;
  push_public_key: string;
  push_private_key: string;

  notify_on_user_register: boolean;
  notify_on_sale: boolean;
  notify_on_payment: boolean;
  notify_on_low_stock: boolean;
  notify_on_backup: boolean;
  notify_on_error: boolean;
}

interface ConfiguracaoSeguranca {
  two_factor_auth: boolean;
  session_timeout: number;
  max_login_attempts: number;
  lockout_duration: number;
  password_min_length: number;
  password_require_uppercase: boolean;
  password_require_lowercase: boolean;
  password_require_numbers: boolean;
  password_require_symbols: boolean;
  password_expiry_days: number;
  jwt_secret?: string;
  api_rate_limit: number;
  ip_whitelist: string[];
  maintenance_mode: boolean;
}

interface ConfiguracaoBackup {
  auto_backup: boolean;
  backup_frequency: "hourly" | "daily" | "weekly" | "monthly";
  backup_time: string;
  backup_retention_days: number;
  backup_tables: string[];
  backup_compression: boolean;
  backup_encryption: boolean;
  backup_location: string;
  backup_cloud_enabled: boolean;
  backup_cloud_provider?: string;
  backup_cloud_bucket?: string;
  backup_notify_on_failure: boolean;
}

interface ConfiguracaoPersonalizacao {
  theme: "light" | "dark" | "system";
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  font_family: string;
  font_size: "small" | "medium" | "large";
  sidebar_collapsed: boolean;
  dense_mode: boolean;
  animations_enabled: boolean;
  custom_css?: string;
  logo_dark_url?: string;
  logo_light_url?: string;
  favicon_url?: string;
}

interface ConfiguracaoSistema {
  sistema_nome: string;
  sistema_versao: string;
  sistema_ambiente: "development" | "staging" | "production";
  debug_mode: boolean;
  log_level: "error" | "warn" | "info" | "debug";
  log_retention_days: number;
  maintenance_message?: string;
  allow_registrations: boolean;
  require_email_verification: boolean;
  default_user_role: string;
  session_driver: "file" | "database" | "redis";
  cache_driver: "file" | "database" | "redis";
  queue_driver: "sync" | "database" | "redis";
}

const ConfigSection = ({
  title,
  description,
  children,
  icon
}: {
  title: string;
  description: string;
  children: React.ReactNode;
  icon: React.ReactNode;
}) => {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <div className="p-2 bg-primary/10 rounded-lg">
            {icon}
          </div>
          <div>
            <CardTitle>{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {children}
      </CardContent>
    </Card>
  );
};

const TestEmailModal = ({
  open,
  onClose,
  onTest
}: {
  open: boolean;
  onClose: () => void;
  onTest: (email: string) => void;
}) => {
  const [email, setEmail] = useState("");

  return (
    <AlertDialog open={open} onOpenChange={onClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Testar Configurações de Email</AlertDialogTitle>
          <AlertDialogDescription>
            Enviar um email de teste para verificar as configurações SMTP.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="py-4">
          <Label htmlFor="test-email">Email de teste</Label>
          <Input
            id="test-email"
            type="email"
            placeholder="seu@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1"
          />
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={() => onTest(email)}>
            Enviar Teste
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

const ManualBackupModal = ({
  open,
  onClose,
  onBackup
}: {
  open: boolean;
  onClose: () => void;
  onBackup: (options: any) => void;
}) => {
  const [options, setOptions] = useState({
    includeMedia: true,
    compression: true,
    encryption: false,
    description: "",
  });

  return (
    <AlertDialog open={open} onOpenChange={onClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Criar Backup Manual</AlertDialogTitle>
          <AlertDialogDescription>
            Escolha as opções para o backup manual.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Descrição (opcional)</Label>
            <Input
              placeholder="Ex: Backup antes da atualização"
              value={options.description}
              onChange={(e) => setOptions({ ...options, description: e.target.value })}
            />
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Incluir mídias</Label>
                <p className="text-xs text-gray-500">Imagens e arquivos</p>
              </div>
              <Switch
                checked={options.includeMedia}
                onCheckedChange={(checked) => setOptions({ ...options, includeMedia: checked })}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Compressão</Label>
                <p className="text-xs text-gray-500">Reduzir tamanho do arquivo</p>
              </div>
              <Switch
                checked={options.compression}
                onCheckedChange={(checked) => setOptions({ ...options, compression: checked })}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Criptografia</Label>
                <p className="text-xs text-gray-500">Proteger com senha</p>
              </div>
              <Switch
                checked={options.encryption}
                onCheckedChange={(checked) => setOptions({ ...options, encryption: checked })}
              />
            </div>
          </div>
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={() => onBackup(options)}>
            Iniciar Backup
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

const Hash = (props: any) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="4" y1="9" x2="20" y2="9" />
    <line x1="4" y1="15" x2="20" y2="15" />
    <line x1="10" y1="3" x2="8" y2="21" />
    <line x1="16" y1="3" x2="14" y2="21" />
  </svg>
);

export const Configuracoes = () => {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("geral");
  const [showPassword, setShowPassword] = useState<Record<string, boolean>>({});
  const [isTestEmailOpen, setIsTestEmailOpen] = useState(false);
  const [isManualBackupOpen, setIsManualBackupOpen] = useState(false);
  const [isResetDialogOpen, setIsResetDialogOpen] = useState(false);
  const [showRsaKeys, setShowRsaKeys] = useState(false);

  const [geral, setGeral] = useState<ConfiguracaoGeral>({
    nome_empresa: "",
    nif: "",
    endereco: "",
    cidade: "",
    pais: "",
    telefone: "",
    email: "",
    website: "",
    timezone: "",
    data_formato: "",
    moeda: "",
    idioma: "",
  } as ConfiguracaoGeral);

  const [fiscal, setFiscal] = useState<ConfiguracaoFiscal>({
    regime: "",
    tax_rate: 14,
    invoice_prefix: "",
    invoice_series: "",
    invoice_next_number: 0,
    receipt_prefix: "",
    receipt_series: "",
    receipt_next_number: 0,
    vat_number: "",
    company_type: "",
    economic_activity: "",
    hash_chain_enabled: false,
    hash_algorithm: "SHA-256",
    agt_webservice_url: "",
    agt_api_key: "",
    agt_sync_enabled: false,
    invoice_immutability: false,
    invoice_footer_text: "",
    tax_rates: [],
  } as ConfiguracaoFiscal);

  const [notificacao, setNotificacao] = useState<ConfiguracaoNotificacao>({
    email_enabled: false,
    email_smtp_host: "",
    email_smtp_port: 587,
    email_smtp_secure: false,
    email_smtp_user: "",
    email_smtp_pass: "",
    email_from: "",
    email_from_name: "",
    sms_enabled: false,
    sms_provider: "",
    sms_api_key: "",
    sms_api_secret: "",
    sms_sender: "",
    push_enabled: false,
    push_public_key: "",
    push_private_key: "",
    notify_on_user_register: false,
    notify_on_sale: false,
    notify_on_payment: false,
    notify_on_low_stock: false,
    notify_on_backup: false,
    notify_on_error: false,
  } as ConfiguracaoNotificacao);

  const [seguranca, setSeguranca] = useState<ConfiguracaoSeguranca>({
    two_factor_auth: false,
    session_timeout: 30,
    max_login_attempts: 5,
    lockout_duration: 15,
    password_min_length: 8,
    password_require_uppercase: false,
    password_require_lowercase: false,
    password_require_numbers: false,
    password_require_symbols: false,
    password_expiry_days: 90,
    api_rate_limit: 60,
    ip_whitelist: [],
    maintenance_mode: false,
  } as ConfiguracaoSeguranca);

  const [backup, setBackup] = useState<ConfiguracaoBackup>({
    auto_backup: false,
    backup_frequency: "daily",
    backup_time: "",
    backup_retention_days: 30,
    backup_tables: [],
    backup_compression: false,
    backup_encryption: false,
    backup_location: "",
    backup_cloud_enabled: false,
    backup_notify_on_failure: false,
  } as ConfiguracaoBackup);

  const [personalizacao, setPersonalizacao] = useState<ConfiguracaoPersonalizacao>({
    theme: "system",
    primary_color: "#3b82f6",
    secondary_color: "",
    accent_color: "",
    font_family: "",
    font_size: "medium",
    sidebar_collapsed: false,
    dense_mode: false,
    animations_enabled: false,
  } as ConfiguracaoPersonalizacao);

  const [sistema, setSistema] = useState<ConfiguracaoSistema>({
    sistema_nome: "",
    sistema_versao: "",
    sistema_ambiente: "production",
    debug_mode: false,
    log_level: "info",
    log_retention_days: 30,
    allow_registrations: false,
    require_email_verification: false,
    default_user_role: "",
    session_driver: "database",
    cache_driver: "file",
    queue_driver: "database",
  } as ConfiguracaoSistema);

  const { data: configData, isLoading } = useQuery({
    queryKey: ["configuracoes"],
    queryFn: () => configuracoesRoutes.getAll(),
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (!configData) return;

    if (configData.geral) setGeral(configData.geral as ConfiguracaoGeral);
    if (configData.fiscal) setFiscal(configData.fiscal as ConfiguracaoFiscal);
    if (configData.notificacao) setNotificacao(configData.notificacao as ConfiguracaoNotificacao);
    if (configData.seguranca) setSeguranca(configData.seguranca as ConfiguracaoSeguranca);
    if (configData.backup) setBackup(configData.backup as ConfiguracaoBackup);
    if (configData.personalizacao) setPersonalizacao(configData.personalizacao as ConfiguracaoPersonalizacao);
    if (configData.sistema) setSistema(configData.sistema as ConfiguracaoSistema);
  }, [configData]);

  const saveMutation = useMutation({
    mutationFn: (payload: any) => configuracoesRoutes.save(payload),
    onSuccess: () => {
      toast.success("Configurações salvas com sucesso!");
      queryClient.invalidateQueries({ queryKey: ["configuracoes"] });
      queryClient.invalidateQueries({
        queryKey: ["configuracoes", "personalizacao"],
      });
    },
    onError: (err: any) => {
      console.error(err);
      toast.error(err?.response?.data?.message || "Erro ao salvar configurações");
    },
  });

  const handleSave = () => {
    saveMutation.mutate({
      geral,
      fiscal,
      notificacao,
      seguranca,
      backup,
      personalizacao,
      sistema,
    });
  };


  const resetMutation = useMutation({
    mutationFn: () => configuracoesRoutes.reset(),
    onSuccess: () => {
      toast.success("Configurações restauradas com sucesso!");
      queryClient.invalidateQueries({ queryKey: ["configuracoes"] });
      setIsResetDialogOpen(false);
    },
    onError: () => toast.error("Erro ao restaurar configurações"),
  });

  const handleResetToDefault = () => {
    resetMutation.mutate();
  };

  const togglePasswordVisibility = (field: string) => {
    setShowPassword(prev => ({ ...prev, [field]: !prev[field] }));
  };

  const addTaxRate = () => {
    const newRate = {
      id: Date.now().toString(),
      name: "Nova Taxa",
      rate: 0,
      is_default: false,
    };
    setFiscal({
      ...fiscal,
      tax_rates: [...fiscal.tax_rates, newRate],
    });
  };

  const updateTaxRate = (id: string, field: string, value: any) => {
    setFiscal({
      ...fiscal,
      tax_rates: fiscal.tax_rates.map(rate =>
        rate.id === id ? { ...rate, [field]: value } : rate
      ),
    });
  };

  const removeTaxRate = (id: string) => {
    setFiscal({
      ...fiscal,
      tax_rates: fiscal.tax_rates.filter(rate => rate.id !== id),
    });
  };

  const testEmailMutation = useMutation({
    mutationFn: async (email: string) => {
      const { data } = await api.post("/configuracoes/testar-email", { email });
      return data;
    },
    onSuccess: () => {
      toast.success("Email enviado!");
      setIsTestEmailOpen(false);
    },
    onError: () => toast.error("Erro ao enviar email"),
  });

  const handleTestEmail = (email: string) => testEmailMutation.mutate(email);

  const backupMutation = useMutation({
    mutationFn: async (opts: any) => {
      const { data } = await api.post("/configuracoes/backup", opts);
      return data;
    },
    onSuccess: () => {
      toast.success("Backup iniciado!");
      setIsManualBackupOpen(false);
    },
    onError: () => toast.error("Erro ao criar backup"),
  });

  const handleManualBackup = (opts: any) => backupMutation.mutate(opts);

  const rsaMutation = useMutation({
    mutationFn: async () => {
      const { data } = await api.post("/configuracoes/gerar-rsa");
      return data;
    },
    onSuccess: (res) => {
      setFiscal({
        ...fiscal,
        rsa_public_key: res.data.publicKey,
        rsa_private_key: res.data.privateKey,
      });
      setShowRsaKeys(true);
      toast.success("Par de chaves RSA gerado!");
    },
    onError: () => toast.error("Erro ao gerar RSA"),
  });

  const handleGenerateRSA = () => rsaMutation.mutate();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoaderCircle className="h-8 w-8 animate-spin text-gray-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Configurações</h1>
          <p className="text-muted-foreground">
            Gerencie todas as configurações do sistema
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setIsResetDialogOpen(true)}
            disabled={resetMutation.isPending}
          >
            {resetMutation.isPending ? (
              <LoaderCircle className="h-4 w-4 mr-2 animate-spin" />
            ) : (

              <RefreshCw className="h-4 w-4 mr-2" />
            )}
            Restaurar Padrão
          </Button>
          <Button
            onClick={handleSave}
            disabled={saveMutation.isPending}
            className="bg-blue-600 hover:bg-blue-700 min-w-[100px]"
          >
            {saveMutation.isPending ? (
              <>
                <LoaderCircle className="h-4 w-4 mr-2 animate-spin" />
                Salvando...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Salvar
              </>
            )}
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid grid-cols-7 w-full">
          <TabsTrigger value="geral">Geral</TabsTrigger>
          <TabsTrigger value="fiscal">Fiscal</TabsTrigger>
          <TabsTrigger value="notificacoes">Notificações</TabsTrigger>
          <TabsTrigger value="seguranca">Segurança</TabsTrigger>
          <TabsTrigger value="backup">Backup</TabsTrigger>
          <TabsTrigger value="personalizacao">Personalização</TabsTrigger>
          <TabsTrigger value="sistema">Sistema</TabsTrigger>
        </TabsList>

        <TabsContent value="geral" className="space-y-4">
          <ConfigSection
            title="Informações da Empresa"
            description="Dados básicos da sua empresa"
            icon={<Building className="h-5 w-5" />}
          >
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Nome da Empresa</Label>
                <Input
                  value={geral.nome_empresa}
                  onChange={(e) => setGeral({ ...geral, nome_empresa: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>NIF</Label>
                <Input
                  value={geral.nif}
                  onChange={(e) => setGeral({ ...geral, nif: e.target.value })}
                />
              </div>
              <div className="space-y-2 col-span-2">
                <Label>Endereço</Label>
                <Input
                  value={geral.endereco}
                  onChange={(e) => setGeral({ ...geral, endereco: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Cidade</Label>
                <Input
                  value={geral.cidade}
                  onChange={(e) => setGeral({ ...geral, cidade: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>País</Label>
                <Select
                  value={geral.pais}
                  onValueChange={(value) => setGeral({ ...geral, pais: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Angola">Angola</SelectItem>
                    <SelectItem value="Brasil">Brasil</SelectItem>
                    <SelectItem value="Portugal">Portugal</SelectItem>
                    <SelectItem value="Moçambique">Moçambique</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </ConfigSection>

          <ConfigSection
            title="Contato"
            description="Informações de contato"
            icon={<Phone className="h-5 w-5" />}
          >
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Telefone</Label>
                <Input
                  value={geral.telefone}
                  onChange={(e) => setGeral({ ...geral, telefone: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input
                  type="email"
                  value={geral.email}
                  onChange={(e) => setGeral({ ...geral, email: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Website</Label>
                <Input
                  value={geral.website}
                  onChange={(e) => setGeral({ ...geral, website: e.target.value })}
                />
              </div>
            </div>
          </ConfigSection>

          <ConfigSection
            title="Localização e Formatação"
            description="Configurações regionais"
            icon={<Globe className="h-5 w-5" />}
          >
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Fuso Horário</Label>
                <Select
                  value={geral.timezone}
                  onValueChange={(value) => setGeral({ ...geral, timezone: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Africa/Luanda">Africa/Luanda (UTC+1)</SelectItem>
                    <SelectItem value="Africa/Maputo">Africa/Maputo (UTC+2)</SelectItem>
                    <SelectItem value="America/Sao_Paulo">America/Sao_Paulo (UTC-3)</SelectItem>
                    <SelectItem value="Europe/Lisbon">Europe/Lisbon (UTC+0)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Formato de Data</Label>
                <Select
                  value={geral.data_formato}
                  onValueChange={(value) => setGeral({ ...geral, data_formato: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                    <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
                    <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Moeda</Label>
                <Select
                  value={geral.moeda}
                  onValueChange={(value) => setGeral({ ...geral, moeda: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="AOA">Kwanza (AOA)</SelectItem>
                    <SelectItem value="BRL">Real (BRL)</SelectItem>
                    <SelectItem value="EUR">Euro (EUR)</SelectItem>
                    <SelectItem value="USD">Dólar (USD)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Idioma</Label>
                <Select
                  value={geral.idioma}
                  onValueChange={(value) => setGeral({ ...geral, idioma: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pt-AO">Português (Angola)</SelectItem>
                    <SelectItem value="pt-BR">Português (Brasil)</SelectItem>
                    <SelectItem value="pt-PT">Português (Portugal)</SelectItem>
                    <SelectItem value="en-US">English (US)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </ConfigSection>
        </TabsContent>

        <TabsContent value="fiscal" className="space-y-4">
          <ConfigSection
            title="Configurações Fiscais"
            description="Impostos e documentos fiscais"
            icon={<FileText className="h-5 w-5" />}
          >
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Regime Tributário</Label>
                <Select
                  value={fiscal.regime}
                  onValueChange={(value) => setFiscal({ ...fiscal, regime: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="normal">Regime Normal</SelectItem>
                    <SelectItem value="simples">Simples Nacional</SelectItem>
                    <SelectItem value="isento">Isento</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Taxa de Imposto (%)</Label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={fiscal.tax_rate}
                  onChange={(e) => setFiscal({ ...fiscal, tax_rate: parseFloat(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label>Número de Contribuinte</Label>
                <Input
                  value={fiscal.vat_number}
                  onChange={(e) => setFiscal({ ...fiscal, vat_number: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Tipo de Empresa</Label>
                <Select
                  value={fiscal.company_type}
                  onValueChange={(value) => setFiscal({ ...fiscal, company_type: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="limitada">Sociedade Limitada</SelectItem>
                    <SelectItem value="sa">Sociedade Anônima</SelectItem>
                    <SelectItem value="uni">Empresário Individual</SelectItem>
                    <SelectItem value="ei">Empreendedor Individual</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </ConfigSection>

          <ConfigSection
            title="Certificação Digital AGT"
            description="Chaves RSA e certificados para assinatura de documentos"
            icon={<BadgeCheck className="h-5 w-5" />}
          >
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Nº Certificado AGT</Label>
                <Input
                  value={fiscal.certificate_number}
                  onChange={(e) => setFiscal({ ...fiscal, certificate_number: e.target.value })}
                  placeholder="CERT-2024-XXXXX"
                />
              </div>
              <div className="space-y-2">
                <Label>Nº Certificado do Software</Label>
                <Input
                  value={fiscal.software_certificate}
                  onChange={(e) => setFiscal({ ...fiscal, software_certificate: e.target.value })}
                  placeholder="SOFT-2024-XXXXX"
                />
              </div>
            </div>

            <Separator />

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <div>
                  <Label className="text-base">Par de Chaves RSA</Label>
                  <p className="text-xs text-gray-500">Chaves pública e privada para assinatura digital</p>
                </div>
                <Button onClick={handleGenerateRSA} variant="outline" size="sm"
                  disabled={rsaMutation.isPending}
                >
                  {rsaMutation.isPending ? (
                    <LoaderCircle className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Key className="h-4 w-4 mr-2" />
                  )}
                  {rsaMutation.isPending ? "Gerando..." : "Gerar Novo Par"}
                </Button>
              </div>

              {fiscal.rsa_public_key ? (
                <div className="space-y-2">
                  <div className="space-y-1">
                    <Label>Chave Pública</Label>
                    <Textarea
                      value={fiscal.rsa_public_key}
                      readOnly
                      className="font-mono text-xs h-20 bg-gray-50"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Chave Privada</Label>
                    <Input
                      value={fiscal.rsa_private_key}
                      type={showRsaKeys ? "text" : "password"}
                      readOnly
                      className="font-mono text-xs h-20 bg-gray-50"
                    />
                    <Button variant="link" size="sm" onClick={() => setShowRsaKeys(!showRsaKeys)}>
                      {showRsaKeys ? <EyeOff className="h-3 w-3 mr-1" /> : <Eye className="h-3 w-3 mr-1" />}
                      {showRsaKeys ? "Ocultar" : "Mostrar"} chave privada
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-gray-50 rounded-lg text-center text-sm text-gray-500">
                  Nenhuma chave RSA configurada. Gere um novo par.
                </div>
              )}
            </div>
          </ConfigSection>

          <ConfigSection
            title="Integridade - Hash Encadeado"
            description="Garantia de imutabilidade da sequência de documentos"
            icon={<Fingerprint className="h-5 w-5" />}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Ativar Hash Encadeado</Label>
                  <p className="text-xs text-gray-500">Cada documento incluirá o hash do anterior</p>
                </div>
                <Switch
                  checked={fiscal.hash_chain_enabled}
                  onCheckedChange={(checked) => setFiscal({ ...fiscal, hash_chain_enabled: checked })}
                />
              </div>

              {fiscal.hash_chain_enabled && (
                <div className="space-y-2">
                  <Label>Algoritmo de Hash</Label>
                  <Select
                    value={fiscal.hash_algorithm}
                    onValueChange={(value) => setFiscal({ ...fiscal, hash_algorithm: value })}
                  >
                    <SelectTrigger className="w-full md:w-1/2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SHA-256">SHA-256 (Recomendado)</SelectItem>
                      <SelectItem value="SHA-512">SHA-512</SelectItem>
                      <SelectItem value="SHA3-256">SHA3-256</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
          </ConfigSection>


          <ConfigSection
            title="Web Services AGT"
            description="Comunicação em tempo real com a administração tributária"
            icon={<Link2 className="h-5 w-5" />}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Sincronização em tempo real</Label>
                  <p className="text-xs text-gray-500">Enviar documentos automaticamente para validação</p>
                </div>
                <Switch
                  checked={fiscal.agt_sync_enabled}
                  onCheckedChange={(checked) => setFiscal({ ...fiscal, agt_sync_enabled: checked })}
                />
              </div>

              {fiscal.agt_sync_enabled && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>URL do Web Service</Label>
                    <Input
                      value={fiscal.agt_webservice_url}
                      onChange={(e) => setFiscal({ ...fiscal, agt_webservice_url: e.target.value })}
                      placeholder="https://sifphml.minfin.gov.ao/sigt/fe/v1/"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Chave API / Token</Label>
                    <Input
                      value={fiscal.agt_api_key}
                      onChange={(e) => setFiscal({ ...fiscal, agt_api_key: e.target.value })}
                      placeholder="Chave fornecida pela AGT"
                    />
                  </div>
                </div>
              )}
            </div>
          </ConfigSection>



          <ConfigSection
            title="Imutabilidade Documental"
            description="Proteção contra edição e exclusão de documentos fiscais"
            icon={<ShieldCheck className="h-5 w-5" />}
          >
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Proibir edição/exclusão após emissão</Label>
                <p className="text-xs text-gray-500">
                  Documentos fiscais não poderão ser alterados ou removidos após finalizados
                </p>
              </div>
              <Switch
                checked={fiscal.invoice_immutability}
                onCheckedChange={(checked) => setFiscal({ ...fiscal, invoice_immutability: checked })}
              />
            </div>
          </ConfigSection>

          <ConfigSection
            title="Menção de Certificação"
            description="Personalize o rodapé dos documentos fiscais"
            icon={<ScrollText className="h-5 w-5" />}
          >
            <div className="space-y-2">
              <Label>Texto do Rodapé</Label>
              <Textarea
                value={fiscal.invoice_footer_text}
                onChange={(e) => setFiscal({ ...fiscal, invoice_footer_text: e.target.value })}
                rows={3}
                placeholder="Use EKO, [CERTIFICADO], [NIF] como placeholders"
              />
              <p className="text-xs text-gray-500">
                Placeholders disponíveis: <code>EKO</code>, <code>[CERTIFICADO]</code>, <code>[NIF]</code>, <code>1.0</code>
              </p>
              <div className="p-2 bg-gray-50 rounded text-xs">
                Prévia: {fiscal.invoice_footer_text
                  ?.replace('EKO', sistema.sistema_nome)
                  ?.replace('[CERTIFICADO]', fiscal.software_certificate || 'XXXXX')
                  ?.replace('[NIF]', fiscal.vat_number || 'NIF')
                  ?.replace('1.0', sistema.sistema_versao)
                }
              </div>
            </div>
          </ConfigSection>

          <ConfigSection
            title="Taxas de IVA / Impostos"
            description="Gerencie as diferentes taxas aplicáveis"
            icon={<QrCode className="h-5 w-5" />}
          >
            <div className="space-y-3">
              {fiscal.tax_rates.map((rate) => (
                <div key={rate.id} className="flex items-center gap-2">
                  <div className="flex-1">
                    <Input
                      value={rate.name}
                      onChange={(e) => updateTaxRate(rate.id, "name", e.target.value)}
                      placeholder="Nome da taxa"
                      className="h-8 text-sm"
                    />
                  </div>
                  <div className="w-24">
                    <Input
                      type="number"
                      min="0"
                      max="100"
                      step="0.01"
                      value={rate.rate}
                      onChange={(e) => updateTaxRate(rate.id, "rate", parseFloat(e.target.value))}
                      placeholder="%"
                      className="h-8 text-sm"
                    />
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0"
                      onClick={() => removeTaxRate(rate.id)}
                    >
                      ×
                    </Button>
                    {rate.is_default && (
                      <BadgeCheck className="h-4 w-4 text-green-500" />
                    )}
                  </div>
                </div>
              ))}
              <Button variant="outline" size="sm" onClick={addTaxRate}>
                + Adicionar taxa
              </Button>
            </div>
          </ConfigSection>

          <ConfigSection
            title="Numeração de Documentos"
            description="Configuração de séries e numeração"
            icon={<Hash className="h-5 w-5" />}
          >
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Prefixo Fatura</Label>
                <Input
                  value={fiscal.invoice_prefix}
                  onChange={(e) => setFiscal({ ...fiscal, invoice_prefix: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Série Fatura</Label>
                <Input
                  value={fiscal.invoice_series}
                  onChange={(e) => setFiscal({ ...fiscal, invoice_series: e.target.value })}
                  maxLength={1}
                />
              </div>
              <div className="space-y-2">
                <Label>Próximo Número</Label>
                <Input
                  type="number"
                  value={fiscal.invoice_next_number}
                  onChange={(e) => setFiscal({ ...fiscal, invoice_next_number: parseInt(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label>Prefixo Recibo</Label>
                <Input
                  value={fiscal.receipt_prefix}
                  onChange={(e) => setFiscal({ ...fiscal, receipt_prefix: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Série Recibo</Label>
                <Input
                  value={fiscal.receipt_series}
                  onChange={(e) => setFiscal({ ...fiscal, receipt_series: e.target.value })}
                  maxLength={1}
                />
              </div>
              <div className="space-y-2">
                <Label>Próximo Número</Label>
                <Input
                  type="number"
                  value={fiscal.receipt_next_number}
                  onChange={(e) => setFiscal({ ...fiscal, receipt_next_number: parseInt(e.target.value) })}
                />
              </div>
            </div>
          </ConfigSection>
        </TabsContent>

        <TabsContent value="notificacoes" className="space-y-4">
          <ConfigSection
            title="Configurações de Email"
            description="Servidor SMTP para envio de emails"
            icon={<Mail className="h-5 w-5" />}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Habilitar Email</Label>
                  <p className="text-xs text-gray-500">Ativar envio de emails</p>
                </div>
                <Switch
                  checked={notificacao.email_enabled}
                  onCheckedChange={(checked) => setNotificacao({ ...notificacao, email_enabled: checked })}
                />
              </div>

              {notificacao.email_enabled && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>SMTP Host</Label>
                      <Input
                        value={notificacao.email_smtp_host}
                        onChange={(e) => setNotificacao({ ...notificacao, email_smtp_host: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>SMTP Port</Label>
                      <Input
                        type="number"
                        value={notificacao.email_smtp_port}
                        onChange={(e) => setNotificacao({ ...notificacao, email_smtp_port: parseInt(e.target.value) })}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>SMTP Seguro (TLS/SSL)</Label>
                    </div>
                    <Switch
                      checked={notificacao.email_smtp_secure}
                      onCheckedChange={(checked) => setNotificacao({ ...notificacao, email_smtp_secure: checked })}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>SMTP Usuário</Label>
                      <Input
                        value={notificacao.email_smtp_user}
                        onChange={(e) => setNotificacao({ ...notificacao, email_smtp_user: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>SMTP Senha</Label>
                      <div className="relative">
                        <Input
                          type={showPassword.smtp ? "text" : "password"}
                          value={notificacao.email_smtp_pass}
                          onChange={(e) => setNotificacao({ ...notificacao, email_smtp_pass: e.target.value })}
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-0 top-0 h-full px-3"
                          onClick={() => togglePasswordVisibility('smtp')}
                        >
                          {showPassword.smtp ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Email Remetente</Label>
                      <Input
                        type="email"
                        value={notificacao.email_from}
                        onChange={(e) => setNotificacao({ ...notificacao, email_from: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Nome Remetente</Label>
                      <Input
                        value={notificacao.email_from_name}
                        onChange={(e) => setNotificacao({ ...notificacao, email_from_name: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <Button
                      variant="outline"
                      onClick={() => setIsTestEmailOpen(true)}
                      disabled={testEmailMutation.isPending}
                    >
                      {testEmailMutation.isPending ? (
                        <LoaderCircle className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <Mail className="h-4 w-4 mr-2" />
                      )}
                      Testar Email
                    </Button>
                  </div>
                </>
              )}
            </div>
          </ConfigSection>

          <ConfigSection
            title="Notificações do Sistema"
            description="Eventos que geram notificações"
            icon={<Bell className="h-5 w-5" />}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Novo usuário registrado</Label>
                </div>
                <Switch
                  checked={notificacao.notify_on_user_register}
                  onCheckedChange={(checked) => setNotificacao({ ...notificacao, notify_on_user_register: checked })}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Nova venda</Label>
                </div>
                <Switch
                  checked={notificacao.notify_on_sale}
                  onCheckedChange={(checked) => setNotificacao({ ...notificacao, notify_on_sale: checked })}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Novo pagamento</Label>
                </div>
                <Switch
                  checked={notificacao.notify_on_payment}
                  onCheckedChange={(checked) => setNotificacao({ ...notificacao, notify_on_payment: checked })}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Estoque baixo</Label>
                </div>
                <Switch
                  checked={notificacao.notify_on_low_stock}
                  onCheckedChange={(checked) => setNotificacao({ ...notificacao, notify_on_low_stock: checked })}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Backup concluído</Label>
                </div>
                <Switch
                  checked={notificacao.notify_on_backup}
                  onCheckedChange={(checked) => setNotificacao({ ...notificacao, notify_on_backup: checked })}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Erros do sistema</Label>
                </div>
                <Switch
                  checked={notificacao.notify_on_error}
                  onCheckedChange={(checked) => setNotificacao({ ...notificacao, notify_on_error: checked })}
                />
              </div>
            </div>
          </ConfigSection>
        </TabsContent>

        <TabsContent value="seguranca" className="space-y-4">
          <ConfigSection
            title="Políticas de Senha"
            description="Requisitos para senhas de usuários"
            icon={<Lock className="h-5 w-5" />}
          >
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Tamanho mínimo</Label>
                <Input
                  type="number"
                  min="4"
                  max="20"
                  value={seguranca.password_min_length}
                  onChange={(e) => setSeguranca({ ...seguranca, password_min_length: parseInt(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label>Expiração (dias)</Label>
                <Input
                  type="number"
                  min="0"
                  value={seguranca.password_expiry_days}
                  onChange={(e) => setSeguranca({ ...seguranca, password_expiry_days: parseInt(e.target.value) })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Requer letra maiúscula</Label>
                <Switch
                  checked={seguranca.password_require_uppercase}
                  onCheckedChange={(checked) => setSeguranca({ ...seguranca, password_require_uppercase: checked })}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label>Requer letra minúscula</Label>
                <Switch
                  checked={seguranca.password_require_lowercase}
                  onCheckedChange={(checked) => setSeguranca({ ...seguranca, password_require_lowercase: checked })}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label>Requer números</Label>
                <Switch
                  checked={seguranca.password_require_numbers}
                  onCheckedChange={(checked) => setSeguranca({ ...seguranca, password_require_numbers: checked })}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label>Requer símbolos</Label>
                <Switch
                  checked={seguranca.password_require_symbols}
                  onCheckedChange={(checked) => setSeguranca({ ...seguranca, password_require_symbols: checked })}
                />
              </div>
            </div>
          </ConfigSection>

          <ConfigSection
            title="Sessão e Login"
            description="Configurações de autenticação"
            icon={<Key className="h-5 w-5" />}
          >
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Timeout da sessão (minutos)</Label>
                <Input
                  type="number"
                  min="5"
                  max="1440"
                  value={seguranca.session_timeout}
                  onChange={(e) => setSeguranca({ ...seguranca, session_timeout: parseInt(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label>Tentativas máximas de login</Label>
                <Input
                  type="number"
                  min="1"
                  max="10"
                  value={seguranca.max_login_attempts}
                  onChange={(e) => setSeguranca({ ...seguranca, max_login_attempts: parseInt(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label>Bloqueio (minutos)</Label>
                <Input
                  type="number"
                  min="1"
                  max="60"
                  value={seguranca.lockout_duration}
                  onChange={(e) => setSeguranca({ ...seguranca, lockout_duration: parseInt(e.target.value) })}
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-4">
              <div className="space-y-0.5">
                <Label>Autenticação de dois fatores</Label>
                <p className="text-xs text-gray-500">Requer código adicional no login</p>
              </div>
              <Switch
                checked={seguranca.two_factor_auth}
                onCheckedChange={(checked) => setSeguranca({ ...seguranca, two_factor_auth: checked })}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Modo de manutenção</Label>
                <p className="text-xs text-gray-500">Apenas administradores podem acessar</p>
              </div>
              <Switch
                checked={seguranca.maintenance_mode}
                onCheckedChange={(checked) => setSeguranca({ ...seguranca, maintenance_mode: checked })}
              />
            </div>
          </ConfigSection>
        </TabsContent>

        <TabsContent value="backup" className="space-y-4">
          <ConfigSection
            title="Backup Automático"
            description="Configurações de backup programado"
            icon={<HardDrive className="h-5 w-5" />}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Backup automático</Label>
                  <p className="text-xs text-gray-500">Realizar backups automaticamente</p>
                </div>
                <Switch
                  checked={backup.auto_backup}
                  onCheckedChange={(checked) => setBackup({ ...backup, auto_backup: checked })}
                />
              </div>

              {backup.auto_backup && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Frequência</Label>
                      <Select
                        value={backup.backup_frequency}
                        onValueChange={(value: any) => setBackup({ ...backup, backup_frequency: value })}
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
                    <div className="space-y-2">
                      <Label>Horário</Label>
                      <Input
                        type="time"
                        value={backup.backup_time}
                        onChange={(e) => setBackup({ ...backup, backup_time: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Dias de retenção</Label>
                      <Input
                        type="number"
                        min="1"
                        max="365"
                        value={backup.backup_retention_days}
                        onChange={(e) => setBackup({ ...backup, backup_retention_days: parseInt(e.target.value) })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Localização</Label>
                      <Input
                        value={backup.backup_location}
                        onChange={(e) => setBackup({ ...backup, backup_location: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label>Compressão</Label>
                      <Switch
                        checked={backup.backup_compression}
                        onCheckedChange={(checked) => setBackup({ ...backup, backup_compression: checked })}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label>Criptografia</Label>
                      <Switch
                        checked={backup.backup_encryption}
                        onCheckedChange={(checked) => setBackup({ ...backup, backup_encryption: checked })}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label>Notificar falhas</Label>
                      <Switch
                        checked={backup.backup_notify_on_failure}
                        onCheckedChange={(checked) => setBackup({ ...backup, backup_notify_on_failure: checked })}
                      />
                    </div>
                  </div>
                </>
              )}

              <Separator />

              <div className="flex justify-between items-center">
                <div>
                  <h4 className="font-medium">Backup Manual</h4>
                  <p className="text-sm text-gray-500">Criar um backup agora</p>
                </div>
                <Button
                  variant="outline"
                  onClick={() => setIsManualBackupOpen(true)}
                  disabled={backupMutation.isPending}
                >
                  {backupMutation.isPending ? (
                    <LoaderCircle className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Download className="h-4 w-4 mr-2" />
                  )}
                  Criar Backup
                </Button>
              </div>
            </div>
          </ConfigSection>
        </TabsContent>

        <TabsContent value="personalizacao" className="space-y-4">
          <ConfigSection
            title="Aparência"
            description="Tema e cores do sistema"
            icon={<Palette className="h-5 w-5" />}
          >
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Tema</Label>
                <Select
                  value={personalizacao.theme}
                  onValueChange={(value: any) => setPersonalizacao({ ...personalizacao, theme: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="light">Claro</SelectItem>
                    <SelectItem value="dark">Escuro</SelectItem>
                    <SelectItem value="system">Sistema</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Fonte</Label>
                <Select
                  value={personalizacao.font_family}
                  onValueChange={(value) => setPersonalizacao({ ...personalizacao, font_family: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Inter">Inter</SelectItem>
                    <SelectItem value="Roboto">Roboto</SelectItem>
                    <SelectItem value="Poppins">Poppins</SelectItem>
                    <SelectItem value="Open Sans">Open Sans</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Tamanho da fonte</Label>
                <Select
                  value={personalizacao.font_size}
                  onValueChange={(value: any) => setPersonalizacao({ ...personalizacao, font_size: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="small">Pequeno</SelectItem>
                    <SelectItem value="medium">Médio</SelectItem>
                    <SelectItem value="large">Grande</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Cor primária</Label>
                <div className="flex gap-2">
                  <Input
                    type="color"
                    value={personalizacao.primary_color}
                    onChange={(e) => setPersonalizacao({ ...personalizacao, primary_color: e.target.value })}
                    className="w-12 p-1 h-10"
                  />
                  <Input
                    value={personalizacao.primary_color}
                    onChange={(e) => setPersonalizacao({ ...personalizacao, primary_color: e.target.value })}
                    className="flex-1"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2 pt-4">
              <div className="flex items-center justify-between">
                <Label>Modo denso</Label>
                <Switch
                  checked={personalizacao.dense_mode}
                  onCheckedChange={(checked) => setPersonalizacao({ ...personalizacao, dense_mode: checked })}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label>Animações</Label>
                <Switch
                  checked={personalizacao.animations_enabled}
                  onCheckedChange={(checked) => setPersonalizacao({ ...personalizacao, animations_enabled: checked })}
                />
              </div>
            </div>
          </ConfigSection>
        </TabsContent>

        <TabsContent value="sistema" className="space-y-4">
          <ConfigSection
            title="Informações do Sistema"
            description="Versão e ambiente"
            icon={<Server className="h-5 w-5" />}
          >
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Nome do Sistema</Label>
                <Input
                  value={sistema.sistema_nome}
                  onChange={(e) => setSistema({ ...sistema, sistema_nome: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Versão</Label>
                <Input
                  value={sistema.sistema_versao}
                  onChange={(e) => setSistema({ ...sistema, sistema_versao: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Ambiente</Label>
                <Select
                  value={sistema.sistema_ambiente}
                  onValueChange={(value: any) => setSistema({ ...sistema, sistema_ambiente: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="development">Desenvolvimento</SelectItem>
                    <SelectItem value="staging">Homologação</SelectItem>
                    <SelectItem value="production">Produção</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Modo debug</Label>
                <div className="flex items-center h-10">
                  <Switch
                    checked={sistema.debug_mode}
                    onCheckedChange={(checked) => setSistema({ ...sistema, debug_mode: checked })}
                  />
                </div>
              </div>
            </div>
          </ConfigSection>

          <ConfigSection
            title="Cadastro de Usuários"
            description="Configurações de registro"
            icon={<Users className="h-5 w-5" />}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>Permitir registros</Label>
                <Switch
                  checked={sistema.allow_registrations}
                  onCheckedChange={(checked) => setSistema({ ...sistema, allow_registrations: checked })}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label>Verificar email</Label>
                <Switch
                  checked={sistema.require_email_verification}
                  onCheckedChange={(checked) => setSistema({ ...sistema, require_email_verification: checked })}
                />
              </div>

              <div className="space-y-2">
                <Label>Perfil padrão</Label>
                <Select
                  value={sistema.default_user_role}
                  onValueChange={(value) => setSistema({ ...sistema, default_user_role: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ADMINISTRADOR">Administrador</SelectItem>
                    <SelectItem value="OPERADOR">Operador</SelectItem>
                    <SelectItem value="VISUALIZADOR">Visualizador</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </ConfigSection>
        </TabsContent>
      </Tabs>

      <TestEmailModal
        open={isTestEmailOpen}
        onClose={() => setIsTestEmailOpen(false)}
        onTest={handleTestEmail}
      />

      <ManualBackupModal
        open={isManualBackupOpen}
        onClose={() => setIsManualBackupOpen(false)}
        onBackup={handleManualBackup}
      />

      <AlertDialog open={isResetDialogOpen} onOpenChange={setIsResetDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Restaurar configurações padrão?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação irá restaurar todas as configurações para os valores padrão de fábrica.
              Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleResetToDefault}
              disabled={resetMutation.isPending}
              className="bg-red-600 hover:bg-red-700"
            >
              {resetMutation.isPending ? "Restaurando..." : "Restaurar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

