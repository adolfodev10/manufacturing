import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Key, Save, LoaderCircle, RefreshCw, MoreHorizontal, Eye, EyeOff, Download
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { configuracoesRoutes } from "@/modules/services/api/configuracoes";
import { api } from "@/modules/services/api/axios";

/* ---------- Types (mantidos) ---------- */
interface ConfiguracaoGeral {
  nome_empresa: string; nif: string; endereco: string; cidade: string; pais: string;
  telefone: string; email: string; website: string; logo_url?: string;
  timezone: string; data_formato: string; moeda: string; idioma: string;
}
interface ConfiguracaoFiscal {
  regime: string; tax_rate: number; invoice_prefix: string; invoice_series: string;
  invoice_next_number: number; receipt_prefix: string; receipt_series: string;
  receipt_next_number: number; vat_number: string; company_type: string;
  economic_activity: string; certificate_number?: string; software_certificate?: string;
  rsa_private_key?: string; rsa_public_key?: string; hash_chain_enabled: boolean;
  hash_algorithm: string; agt_webservice_url: string; agt_api_key: string;
  agt_sync_enabled: boolean; invoice_immutability: boolean; invoice_footer_text: string;
  tax_rates: { id: string; name: string; rate: number; is_default: boolean }[];
}
interface ConfiguracaoNotificacao {
  email_enabled: boolean; email_smtp_host: string; email_smtp_port: number;
  email_smtp_secure: boolean; email_smtp_user: string; email_smtp_pass: string;
  email_from: string; email_from_name: string;
  sms_enabled: boolean; sms_provider: string; sms_api_key: string;
  sms_api_secret: string; sms_sender: string;
  push_enabled: boolean; push_public_key: string; push_private_key: string;
  notify_on_user_register: boolean; notify_on_sale: boolean; notify_on_payment: boolean;
  notify_on_low_stock: boolean; notify_on_backup: boolean; notify_on_error: boolean;
}
interface ConfiguracaoSeguranca {
  two_factor_auth: boolean; session_timeout: number; max_login_attempts: number;
  lockout_duration: number; password_min_length: number;
  password_require_uppercase: boolean; password_require_lowercase: boolean;
  password_require_numbers: boolean; password_require_symbols: boolean;
  password_expiry_days: number; jwt_secret?: string; api_rate_limit: number;
  ip_whitelist: string[]; maintenance_mode: boolean;
}
interface ConfiguracaoBackup {
  auto_backup: boolean; backup_frequency: "hourly" | "daily" | "weekly" | "monthly";
  backup_time: string; backup_retention_days: number; backup_tables: string[];
  backup_compression: boolean; backup_encryption: boolean; backup_location: string;
  backup_cloud_enabled: boolean; backup_cloud_provider?: string;
  backup_cloud_bucket?: string; backup_notify_on_failure: boolean;
}
interface ConfiguracaoPersonalizacao {
  theme: "light" | "dark" | "system"; primary_color: string; secondary_color: string;
  accent_color: string; font_family: string; font_size: "small" | "medium" | "large";
  sidebar_collapsed: boolean; dense_mode: boolean; animations_enabled: boolean;
  custom_css?: string; logo_dark_url?: string; logo_light_url?: string; favicon_url?: string;
}
interface ConfiguracaoSistema {
  sistema_nome: string; sistema_versao: string;
  sistema_ambiente: "development" | "staging" | "production";
  debug_mode: boolean; log_level: "error" | "warn" | "info" | "debug";
  log_retention_days: number; maintenance_message?: string;
  allow_registrations: boolean; require_email_verification: boolean;
  default_user_role: string;
  session_driver: "file" | "database" | "redis";
  cache_driver: "file" | "database" | "redis";
  queue_driver: "sync" | "database" | "redis";
}

/* ---------- Helpers ---------- */
function Section({ title, description, children }: {
  title: string; description?: string; children: React.ReactNode;
}) {
  return (
    <Card className="border-slate-200 shadow-none">
      <CardHeader className="py-3 px-4 border-b border-slate-100">
        <CardTitle className="text-sm font-semibold text-slate-900">{title}</CardTitle>
        {description && <p className="text-xs text-slate-500 mt-0.5">{description}</p>}
      </CardHeader>
      <CardContent className="p-4 space-y-3">{children}</CardContent>
    </Card>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium text-slate-600">{label}</Label>
      {children}
    </div>
  );
}

function Row({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">{children}</div>;
}

/* ---------- Component ---------- */
export const Configuracoes = () => {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("empresa");
  const [showPassword, setShowPassword] = useState<Record<string, boolean>>({});
  const [isResetDialogOpen, setIsResetDialogOpen] = useState(false);
  const [showRsaKeys, setShowRsaKeys] = useState(false);
  const [, setIsManualBackupOpen] = useState(false);

  const [geral, setGeral] = useState<ConfiguracaoGeral>({} as ConfiguracaoGeral);
  const [fiscal, setFiscal] = useState<ConfiguracaoFiscal>({ tax_rates: [] } as unknown as ConfiguracaoFiscal);
  const [notificacao, setNotificacao] = useState<ConfiguracaoNotificacao>({} as ConfiguracaoNotificacao);
  const [seguranca, setSeguranca] = useState<ConfiguracaoSeguranca>({} as ConfiguracaoSeguranca);
  const [backup, setBackup] = useState<ConfiguracaoBackup>({} as ConfiguracaoBackup);
  const [personalizacao, setPersonalizacao] = useState<ConfiguracaoPersonalizacao>({} as ConfiguracaoPersonalizacao);
  const [sistema, setSistema] = useState<ConfiguracaoSistema>({} as ConfiguracaoSistema);

  const { data: configData, isLoading } = useQuery({
    queryKey: ["configuracoes"],
    queryFn: () => configuracoesRoutes.getAll(),
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (!configData) return;
    if (configData.geral) setGeral((current) => ({ ...current, ...configData.geral }));
    if (configData.fiscal) setFiscal((current) => ({ ...current, ...configData.fiscal }));
    if (configData.notificacao) setNotificacao((current) => ({ ...current, ...configData.notificacao }));
    if (configData.seguranca) setSeguranca((current) => ({ ...current, ...configData.seguranca }));
    if (configData.backup) setBackup((current) => ({ ...current, ...configData.backup }));
    if (configData.personalizacao) setPersonalizacao((current) => ({ ...current, ...configData.personalizacao }));
    if (configData.sistema) setSistema((current) => ({ ...current, ...configData.sistema }));
  }, [configData]);

  const saveMutation = useMutation({
    mutationFn: (payload: any) => configuracoesRoutes.save(payload),
    onSuccess: () => {
      toast.success("Configurações guardadas");
      queryClient.invalidateQueries({ queryKey: ["configuracoes"] });
    },
    onError: (err: any) => toast.error(err?.response?.data?.message || "Erro ao guardar"),
  });

  const resetMutation = useMutation({
    mutationFn: () => configuracoesRoutes.reset(),
    onSuccess: () => {
      toast.success("Configurações restauradas");
      queryClient.invalidateQueries({ queryKey: ["configuracoes"] });
      setIsResetDialogOpen(false);
    },
    onError: () => toast.error("Erro ao restaurar"),
  });

  const testEmailMutation = useMutation({
    mutationFn: async (email: string) => {
      const { data } = await api.post("/configuracoes/testar-email", { email });
      return data;
    },
    onSuccess: () => toast.success("Email enviado"),
    onError: () => toast.error("Erro ao enviar email"),
  });

  const backupMutation = useMutation({
    mutationFn: async () => {
      const { data } = await api.post("/configuracoes/backup", {});
      return data;
    },
    onSuccess: () => { toast.success("Backup iniciado"); setIsManualBackupOpen(false); },
    onError: () => toast.error("Erro ao criar backup"),
  });

  const rsaMutation = useMutation({
    mutationFn: async () => {
      const { data } = await api.post("/configuracoes/gerar-rsa");
      return data;
    },
    onSuccess: (res) => {
      setFiscal((f) => ({ ...f, rsa_public_key: res.data.publicKey, rsa_private_key: res.data.privateKey }));
      setShowRsaKeys(true);
      toast.success("Par de chaves gerado");
    },
    onError: () => toast.error("Erro ao gerar RSA"),
  });

  const handleSave = () =>
    saveMutation.mutate({ geral, fiscal, notificacao, seguranca, backup, personalizacao, sistema });

  const togglePassword = (field: string) =>
    setShowPassword((p) => ({ ...p, [field]: !p[field] }));

  const addTaxRate = () =>
    setFiscal((f) => ({
      ...f,
      tax_rates: [...f.tax_rates, { id: Date.now().toString(), name: "Nova taxa", rate: 0, is_default: false }],
    }));

  const updateTaxRate = (id: string, field: string, value: any) =>
    setFiscal((f) => ({
      ...f,
      tax_rates: f.tax_rates.map((r) => (r.id === id ? { ...r, [field]: value } : r)),
    }));

  const removeTaxRate = (id: string) =>
    setFiscal((f) => ({ ...f, tax_rates: f.tax_rates.filter((r) => r.id !== id) }));

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoaderCircle className="h-6 w-6 animate-spin text-slate-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-6">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-xl md:text-2xl font-semibold text-slate-900">Configurações</h1>
            <p className="text-sm text-slate-500">Empresa, fiscal, segurança e sistema</p>
          </div>
          <div className="flex gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" aria-label="Mais opções">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setIsResetDialogOpen(true)}>
                  <RefreshCw className="h-4 w-4 mr-2" /> Restaurar padrão
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button
              onClick={handleSave}
              disabled={saveMutation.isPending}
              className="bg-slate-900 hover:bg-slate-800"
            >
              {saveMutation.isPending ? (
                <><LoaderCircle className="h-4 w-4 mr-2 animate-spin" /> A guardar…</>
              ) : (
                <><Save className="h-4 w-4 mr-2" /> Guardar</>
              )}
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          {/* Mobile: Select */}
          <div className="sm:hidden">
            <Select value={activeTab} onValueChange={setActiveTab}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="empresa">Empresa</SelectItem>
                <SelectItem value="fiscal">Fiscal</SelectItem>
                <SelectItem value="seguranca">Segurança</SelectItem>
                <SelectItem value="sistema">Sistema</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {/* Desktop: Tabs */}
          <TabsList className="hidden sm:inline-flex bg-white border border-slate-200">
            <TabsTrigger value="empresa">Empresa</TabsTrigger>
            <TabsTrigger value="fiscal">Fiscal</TabsTrigger>
            <TabsTrigger value="seguranca">Segurança</TabsTrigger>
            <TabsTrigger value="sistema">Sistema</TabsTrigger>
          </TabsList>

          {/* ---- EMPRESA ---- */}
          <TabsContent value="empresa" className="mt-4 space-y-4">
            <Section title="Informação da empresa">
              <Row>
                <Field label="Nome da empresa">
                  <Input value={geral.nome_empresa ?? ""} onChange={(e) => setGeral({ ...geral, nome_empresa: e.target.value })} />
                </Field>
                <Field label="NIF">
                  <Input value={geral.nif ?? ""} onChange={(e) => setGeral({ ...geral, nif: e.target.value })} />
                </Field>
              </Row>
              <Field label="Endereço">
                <Input value={geral.endereco ?? ""} onChange={(e) => setGeral({ ...geral, endereco: e.target.value })} />
              </Field>
              <Row>
                <Field label="Cidade">
                  <Input value={geral.cidade ?? ""} onChange={(e) => setGeral({ ...geral, cidade: e.target.value })} />
                </Field>
                <Field label="País">
                  <Select value={geral.pais ?? ""} onValueChange={(v) => setGeral({ ...geral, pais: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Angola">Angola</SelectItem>
                      <SelectItem value="Brasil">Brasil</SelectItem>
                      <SelectItem value="Portugal">Portugal</SelectItem>
                      <SelectItem value="Moçambique">Moçambique</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
              </Row>
            </Section>

            <Section title="Contacto">
              <Row>
                <Field label="Telefone">
                  <Input value={geral.telefone ?? ""} onChange={(e) => setGeral({ ...geral, telefone: e.target.value })} />
                </Field>
                <Field label="Email">
                  <Input type="email" value={geral.email ?? ""} onChange={(e) => setGeral({ ...geral, email: e.target.value })} />
                </Field>
              </Row>
              <Field label="Website">
                <Input value={geral.website ?? ""} onChange={(e) => setGeral({ ...geral, website: e.target.value })} />
              </Field>
            </Section>

            <Section title="Localização e formatação">
              <Row>
                <Field label="Fuso horário">
                  <Select value={geral.timezone ?? ""} onValueChange={(v) => setGeral({ ...geral, timezone: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Africa/Luanda">Africa/Luanda (UTC+1)</SelectItem>
                      <SelectItem value="Africa/Maputo">Africa/Maputo (UTC+2)</SelectItem>
                      <SelectItem value="America/Sao_Paulo">America/Sao_Paulo (UTC-3)</SelectItem>
                      <SelectItem value="Europe/Lisbon">Europe/Lisbon (UTC+0)</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="Formato de data">
                  <Select value={geral.data_formato ?? ""} onValueChange={(v) => setGeral({ ...geral, data_formato: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                      <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
                      <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="Moeda">
                  <Select value={geral.moeda ?? ""} onValueChange={(v) => setGeral({ ...geral, moeda: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="AOA">Kwanza (AOA)</SelectItem>
                      <SelectItem value="BRL">Real (BRL)</SelectItem>
                      <SelectItem value="EUR">Euro (EUR)</SelectItem>
                      <SelectItem value="USD">Dólar (USD)</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="Idioma">
                  <Select value={geral.idioma ?? ""} onValueChange={(v) => setGeral({ ...geral, idioma: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pt-AO">Português (Angola)</SelectItem>
                      <SelectItem value="pt-BR">Português (Brasil)</SelectItem>
                      <SelectItem value="pt-PT">Português (Portugal)</SelectItem>
                      <SelectItem value="en-US">English (US)</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
              </Row>
            </Section>
          </TabsContent>

          {/* ---- FISCAL ---- */}
          <TabsContent value="fiscal" className="mt-4 space-y-4">
            <Section title="Configurações fiscais">
              <Row>
                <Field label="Regime tributário">
                  <Select value={fiscal.regime ?? ""} onValueChange={(v) => setFiscal({ ...fiscal, regime: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="normal">Regime Normal</SelectItem>
                      <SelectItem value="simples">Simples Nacional</SelectItem>
                      <SelectItem value="isento">Isento</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="Taxa de imposto (%)">
                  <Input type="number" min="0" max="100" step="0.01" value={fiscal.tax_rate ?? 0}
                    onChange={(e) => setFiscal({ ...fiscal, tax_rate: parseFloat(e.target.value) })} />
                </Field>
                <Field label="Nº contribuinte">
                  <Input value={fiscal.vat_number ?? ""} onChange={(e) => setFiscal({ ...fiscal, vat_number: e.target.value })} />
                </Field>
                <Field label="Tipo de empresa">
                  <Select value={fiscal.company_type ?? ""} onValueChange={(v) => setFiscal({ ...fiscal, company_type: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="limitada">Sociedade Limitada</SelectItem>
                      <SelectItem value="sa">Sociedade Anônima</SelectItem>
                      <SelectItem value="uni">Empresário Individual</SelectItem>
                      <SelectItem value="ei">Empreendedor Individual</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
              </Row>
            </Section>

            <Section title="Certificação digital AGT">
              <Row>
                <Field label="Nº certificado AGT">
                  <Input value={fiscal.certificate_number ?? ""} onChange={(e) => setFiscal({ ...fiscal, certificate_number: e.target.value })} />
                </Field>
                <Field label="Nº certificado do software">
                  <Input value={fiscal.software_certificate ?? ""} onChange={(e) => setFiscal({ ...fiscal, software_certificate: e.target.value })} />
                </Field>
              </Row>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-900">Par de chaves RSA</p>
                  <p className="text-xs text-slate-500">Chave pública e privada para assinatura</p>
                </div>
                <Button variant="outline" size="sm" onClick={() => rsaMutation.mutate()} disabled={rsaMutation.isPending}>
                  {rsaMutation.isPending ? <LoaderCircle className="h-4 w-4 mr-2 animate-spin" /> : <Key className="h-4 w-4 mr-2" />}
                  {rsaMutation.isPending ? "A gerar…" : "Gerar novo par"}
                </Button>
              </div>
              {fiscal.rsa_public_key ? (
                <div className="space-y-2">
                  <Field label="Chave pública">
                    <Textarea readOnly value={fiscal.rsa_public_key} className="font-mono text-xs h-20 bg-slate-50" />
                  </Field>
                  <Field label="Chave privada">
                    <div className="flex gap-2">
                      <Input
                        type={showRsaKeys ? "text" : "password"}
                        readOnly
                        value={fiscal.rsa_private_key ?? ""}
                        className="font-mono text-xs flex-1 bg-slate-50"
                      />
                      <Button variant="outline" size="icon" onClick={() => setShowRsaKeys(!showRsaKeys)}>
                        {showRsaKeys ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </Field>
                </div>
              ) : (
                <p className="text-xs text-slate-500 text-center py-3">Nenhuma chave configurada.</p>
              )}
            </Section>

            <Section title="Integridade (hash encadeado)">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-900">Ativar hash encadeado</p>
                  <p className="text-xs text-slate-500">Cada documento inclui o hash do anterior</p>
                </div>
                <Switch checked={!!fiscal.hash_chain_enabled} onCheckedChange={(c) => setFiscal({ ...fiscal, hash_chain_enabled: c })} />
              </div>
              {fiscal.hash_chain_enabled && (
                <Field label="Algoritmo">
                  <Select value={fiscal.hash_algorithm ?? ""} onValueChange={(v) => setFiscal({ ...fiscal, hash_algorithm: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SHA-256">SHA-256</SelectItem>
                      <SelectItem value="SHA-512">SHA-512</SelectItem>
                      <SelectItem value="SHA3-256">SHA3-256</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
              )}
            </Section>

            <Section title="Web services AGT">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-900">Sincronização em tempo real</p>
                <Switch checked={!!fiscal.agt_sync_enabled} onCheckedChange={(c) => setFiscal({ ...fiscal, agt_sync_enabled: c })} />
              </div>
              {fiscal.agt_sync_enabled && (
                <Row>
                  <Field label="URL do serviço">
                    <Input value={fiscal.agt_webservice_url ?? ""} onChange={(e) => setFiscal({ ...fiscal, agt_webservice_url: e.target.value })} />
                  </Field>
                  <Field label="Chave API">
                    <Input value={fiscal.agt_api_key ?? ""} onChange={(e) => setFiscal({ ...fiscal, agt_api_key: e.target.value })} />
                  </Field>
                </Row>
              )}
            </Section>

            <Section title="Imutabilidade documental">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-900">Proibir edição/exclusão após emissão</p>
                <Switch checked={!!fiscal.invoice_immutability} onCheckedChange={(c) => setFiscal({ ...fiscal, invoice_immutability: c })} />
              </div>
            </Section>

            <Section title="Menção de certificação">
              <Field label="Texto do rodapé">
                <Textarea rows={3} value={fiscal.invoice_footer_text ?? ""} onChange={(e) => setFiscal({ ...fiscal, invoice_footer_text: e.target.value })} />
              </Field>
            </Section>

            <Section title="Taxas de IVA">
              <div className="space-y-2">
                {fiscal.tax_rates.map((rate) => (
                  <div key={rate.id} className="flex items-center gap-2">
                    <Input value={rate.name} onChange={(e) => updateTaxRate(rate.id, "name", e.target.value)} className="h-8 text-sm flex-1" />
                    <Input type="number" value={rate.rate} onChange={(e) => updateTaxRate(rate.id, "rate", parseFloat(e.target.value))} className="h-8 text-sm w-24" />
                    <Button variant="ghost" size="icon" onClick={() => removeTaxRate(rate.id)} className="h-8 w-8">
                      ×
                    </Button>
                  </div>
                ))}
                <Button variant="outline" size="sm" onClick={addTaxRate}>+ Adicionar taxa</Button>
              </div>
            </Section>

            <Section title="Numeração de documentos">
              <Row>
                <Field label="Prefixo fatura"><Input value={fiscal.invoice_prefix ?? ""} onChange={(e) => setFiscal({ ...fiscal, invoice_prefix: e.target.value })} /></Field>
                <Field label="Série fatura"><Input maxLength={1} value={fiscal.invoice_series ?? ""} onChange={(e) => setFiscal({ ...fiscal, invoice_series: e.target.value })} /></Field>
                <Field label="Próximo nº fatura"><Input type="number" value={fiscal.invoice_next_number ?? 0} onChange={(e) => setFiscal({ ...fiscal, invoice_next_number: parseInt(e.target.value) })} /></Field>
                <Field label="Prefixo recibo"><Input value={fiscal.receipt_prefix ?? ""} onChange={(e) => setFiscal({ ...fiscal, receipt_prefix: e.target.value })} /></Field>
                <Field label="Série recibo"><Input maxLength={1} value={fiscal.receipt_series ?? ""} onChange={(e) => setFiscal({ ...fiscal, receipt_series: e.target.value })} /></Field>
                <Field label="Próximo nº recibo"><Input type="number" value={fiscal.receipt_next_number ?? 0} onChange={(e) => setFiscal({ ...fiscal, receipt_next_number: parseInt(e.target.value) })} /></Field>
              </Row>
            </Section>
          </TabsContent>

          {/* ---- SEGURANÇA ---- */}
          <TabsContent value="seguranca" className="mt-4 space-y-4">
            <Section title="Políticas de senha">
              <Row>
                <Field label="Tamanho mínimo">
                  <Input type="number" min={4} max={20} value={seguranca.password_min_length ?? 8}
                    onChange={(e) => setSeguranca({ ...seguranca, password_min_length: parseInt(e.target.value) })} />
                </Field>
                <Field label="Expiração (dias)">
                  <Input type="number" min={0} value={seguranca.password_expiry_days ?? 90}
                    onChange={(e) => setSeguranca({ ...seguranca, password_expiry_days: parseInt(e.target.value) })} />
                </Field>
              </Row>
              {[
                ["password_require_uppercase", "Requer letra maiúscula"],
                ["password_require_lowercase", "Requer letra minúscula"],
                ["password_require_numbers", "Requer número"],
                ["password_require_symbols", "Requer símbolo"],
              ].map(([key, label]) => (
                <div key={key} className="flex items-center justify-between">
                  <p className="text-sm text-slate-900">{label}</p>
                  <Switch
                    checked={!!(seguranca as any)[key]}
                    onCheckedChange={(c) => setSeguranca({ ...seguranca, [key]: c } as any)}
                  />
                </div>
              ))}
            </Section>

            <Section title="Sessão e login">
              <Row>
                <Field label="Timeout da sessão (min)">
                  <Input type="number" min={5} max={1440} value={seguranca.session_timeout ?? 30}
                    onChange={(e) => setSeguranca({ ...seguranca, session_timeout: parseInt(e.target.value) })} />
                </Field>
                <Field label="Tentativas máximas">
                  <Input type="number" min={1} max={10} value={seguranca.max_login_attempts ?? 5}
                    onChange={(e) => setSeguranca({ ...seguranca, max_login_attempts: parseInt(e.target.value) })} />
                </Field>
                <Field label="Bloqueio (min)">
                  <Input type="number" min={1} max={60} value={seguranca.lockout_duration ?? 15}
                    onChange={(e) => setSeguranca({ ...seguranca, lockout_duration: parseInt(e.target.value) })} />
                </Field>
              </Row>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-900">Autenticação de dois fatores</p>
                  <p className="text-xs text-slate-500">Requer código adicional no login</p>
                </div>
                <Switch checked={!!seguranca.two_factor_auth} onCheckedChange={(c) => setSeguranca({ ...seguranca, two_factor_auth: c })} />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-900">Modo de manutenção</p>
                  <p className="text-xs text-slate-500">Apenas administradores podem acessar</p>
                </div>
                <Switch checked={!!seguranca.maintenance_mode} onCheckedChange={(c) => setSeguranca({ ...seguranca, maintenance_mode: c })} />
              </div>
            </Section>
          </TabsContent>

          {/* ---- SISTEMA ---- */}
          <TabsContent value="sistema" className="mt-4 space-y-4">
            <Section title="Informação do sistema">
              <Row>
                <Field label="Nome">
                  <Input value={sistema.sistema_nome ?? ""} onChange={(e) => setSistema({ ...sistema, sistema_nome: e.target.value })} />
                </Field>
                <Field label="Versão">
                  <Input value={sistema.sistema_versao ?? ""} onChange={(e) => setSistema({ ...sistema, sistema_versao: e.target.value })} />
                </Field>
                <Field label="Ambiente">
                  <Select value={sistema.sistema_ambiente ?? "production"} onValueChange={(v: any) => setSistema({ ...sistema, sistema_ambiente: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="development">Desenvolvimento</SelectItem>
                      <SelectItem value="staging">Homologação</SelectItem>
                      <SelectItem value="production">Produção</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>
                <div className="flex items-center justify-between sm:justify-start sm:gap-3">
                  <p className="text-sm text-slate-900">Modo debug</p>
                  <Switch checked={!!sistema.debug_mode} onCheckedChange={(c) => setSistema({ ...sistema, debug_mode: c })} />
                </div>
              </Row>
            </Section>

            <Section title="Registo de utilizadores">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-900">Permitir registos</p>
                <Switch checked={!!sistema.allow_registrations} onCheckedChange={(c) => setSistema({ ...sistema, allow_registrations: c })} />
              </div>
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-900">Verificar email</p>
                <Switch checked={!!sistema.require_email_verification} onCheckedChange={(c) => setSistema({ ...sistema, require_email_verification: c })} />
              </div>
              <Field label="Perfil padrão">
                <Select value={sistema.default_user_role ?? ""} onValueChange={(v) => setSistema({ ...sistema, default_user_role: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ADMINISTRADOR">Administrador</SelectItem>
                    <SelectItem value="OPERADOR">Operador</SelectItem>
                    <SelectItem value="VISUALIZADOR">Visualizador</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            </Section>

            <Section title="Notificações por email (SMTP)">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-900">Ativar envio de emails</p>
                <Switch checked={!!notificacao.email_enabled} onCheckedChange={(c) => setNotificacao({ ...notificacao, email_enabled: c })} />
              </div>
              {notificacao.email_enabled && (
                <>
                  <Row>
                    <Field label="SMTP host">
                      <Input value={notificacao.email_smtp_host ?? ""} onChange={(e) => setNotificacao({ ...notificacao, email_smtp_host: e.target.value })} />
                    </Field>
                    <Field label="SMTP port">
                      <Input type="number" value={notificacao.email_smtp_port ?? 587} onChange={(e) => setNotificacao({ ...notificacao, email_smtp_port: parseInt(e.target.value) })} />
                    </Field>
                    <Field label="SMTP utilizador">
                      <Input value={notificacao.email_smtp_user ?? ""} onChange={(e) => setNotificacao({ ...notificacao, email_smtp_user: e.target.value })} />
                    </Field>
                    <Field label="SMTP senha">
                      <div className="flex gap-2">
                        <Input
                          type={showPassword.smtp ? "text" : "password"}
                          value={notificacao.email_smtp_pass ?? ""}
                          onChange={(e) => setNotificacao({ ...notificacao, email_smtp_pass: e.target.value })}
                          className="flex-1"
                        />
                        <Button variant="outline" size="icon" onClick={() => togglePassword("smtp")}>
                          {showPassword.smtp ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                      </div>
                    </Field>
                    <Field label="Email remetente">
                      <Input type="email" value={notificacao.email_from ?? ""} onChange={(e) => setNotificacao({ ...notificacao, email_from: e.target.value })} />
                    </Field>
                    <Field label="Nome remetente">
                      <Input value={notificacao.email_from_name ?? ""} onChange={(e) => setNotificacao({ ...notificacao, email_from_name: e.target.value })} />
                    </Field>
                  </Row>
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-slate-900">SMTP seguro (TLS/SSL)</p>
                    <Switch checked={!!notificacao.email_smtp_secure} onCheckedChange={(c) => setNotificacao({ ...notificacao, email_smtp_secure: c })} />
                  </div>
                  <div className="flex justify-end">
                    <Button
                      variant="outline"
                      onClick={() => testEmailMutation.mutate(geral.email)}
                      disabled={testEmailMutation.isPending || !geral.email}
                    >
                      {testEmailMutation.isPending ? "A enviar…" : "Testar envio de email"}
                    </Button>
                  </div>
                </>
              )}
            </Section>

            <Section title="Backup">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-900">Backup automático</p>
                <Switch checked={!!backup.auto_backup} onCheckedChange={(c) => setBackup({ ...backup, auto_backup: c })} />
              </div>
              {backup.auto_backup && (
                <Row>
                  <Field label="Frequência">
                    <Select value={backup.backup_frequency ?? "daily"} onValueChange={(v: any) => setBackup({ ...backup, backup_frequency: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="hourly">Hora a hora</SelectItem>
                        <SelectItem value="daily">Diário</SelectItem>
                        <SelectItem value="weekly">Semanal</SelectItem>
                        <SelectItem value="monthly">Mensal</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>
                  <Field label="Horário">
                    <Input type="time" value={backup.backup_time ?? ""} onChange={(e) => setBackup({ ...backup, backup_time: e.target.value })} />
                  </Field>
                  <Field label="Retenção (dias)">
                    <Input type="number" value={backup.backup_retention_days ?? 30} onChange={(e) => setBackup({ ...backup, backup_retention_days: parseInt(e.target.value) })} />
                  </Field>
                </Row>
              )}
              <div className="flex justify-end">
                <Button variant="outline" onClick={() => backupMutation.mutate()} disabled={backupMutation.isPending}>
                  {backupMutation.isPending ? <LoaderCircle className="h-4 w-4 mr-2 animate-spin" /> : <Download className="h-4 w-4 mr-2" />}
                  Backup agora
                </Button>
              </div>
            </Section>
          </TabsContent>
        </Tabs>

        {/* Modais */}
        <AlertDialog open={isResetDialogOpen} onOpenChange={setIsResetDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Restaurar configurações padrão?</AlertDialogTitle>
              <AlertDialogDescription>Esta ação não pode ser desfeita.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => resetMutation.mutate()}
                disabled={resetMutation.isPending}
                className="bg-rose-600 hover:bg-rose-700"
              >
                {resetMutation.isPending ? "A restaurar…" : "Restaurar"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
};