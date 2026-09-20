import { useEffect, useMemo, useState } from "react";
import {
    User,
    Mail,
    Phone,
    Building2,
    MapPin,
    Lock,
    Eye,
    EyeOff,
    Save,
    ShieldCheck,
    Bell,
    Globe,
    Palette,
    Clock,
    LogOut,
    Trash2,
    CheckCircle2,
    AlertTriangle,
    Camera,
    KeyRound,
    Smartphone,
    LoaderCircle,
    Pencil,
    X,
    FileText,
    Calendar,
} from "lucide-react";
import { toast } from "sonner";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

import { useAuthStore } from "@/modules/services/store/auth-store";

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

interface ProfileData {
    id: string;
    nome: string;
    email: string;
    telefone: string;
    nif: string;
    cargo: string;
    endereco: string;
    cidade: string;
    pais: string;
    bio: string;
    avatarUrl?: string;
    criadoEm: string;
}

interface Preferences {
    idioma: "pt" | "en";
    tema: "light" | "dark" | "system";
    notificacoesEmail: boolean;
    notificacoesPush: boolean;
    resumoSemanal: boolean;
    alertasStock: boolean;
    doisFatores: boolean;
}

interface SessionInfo {
    id: string;
    dispositivo: string;
    ip: string;
    localizacao: string;
    ultimoAcesso: string;
    atual: boolean;
}

interface ActivityItem {
    id: string;
    tipo: "login" | "venda" | "export" | "edicao" | "seguranca";
    descricao: string;
    data: string;
}

/* -------------------------------------------------------------------------- */
/*                                 Constants                                  */
/* -------------------------------------------------------------------------- */

const IDIOMAS = [
    { value: "pt", label: "Português (Angola)" },
    { value: "en", label: "English" },
];

const TEMAS = [
    { value: "light", label: "Claro" },
    { value: "dark", label: "Escuro" },
    { value: "system", label: "Sistema" },
];

const STORAGE_KEY = (id: string) => `profile-${id}`;
const PREF_KEY = (id: string) => `preferences-${id}`;

/* -------------------------------------------------------------------------- */
/*                                  Helpers                                   */
/* -------------------------------------------------------------------------- */

const fmtDateTime = (iso: string) => {
    try {
        return new Date(iso).toLocaleString("pt-PT", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    } catch {
        return iso;
    }
};

const initials = (name: string) =>
    name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((n) => n[0]?.toUpperCase())
        .join("");

const isValidEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const isValidPhone = (v: string) => /^\+?[\d\s-]{7,}$/.test(v);

/* -------------------------------------------------------------------------- */
/*                                Sub-components                              */
/* -------------------------------------------------------------------------- */

function SectionHeader({
    icon,
    title,
    description,
}: {
    icon: React.ReactNode;
    title: string;
    description?: string;
}) {
    return (
        <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-violet-100 text-violet-700">{icon}</div>
            <div>
                <h3 className="text-base font-semibold text-gray-900">{title}</h3>
                {description && <p className="text-sm text-gray-500">{description}</p>}
            </div>
        </div>
    );
}

function FieldRow({
    label,
    value,
    icon,
}: {
    label: string;
    value: string;
    icon?: React.ReactNode;
}) {
    return (
        <div className="flex items-center justify-between py-2.5 border-b last:border-0 border-gray-100">
            <div className="flex items-center gap-2 text-sm text-gray-500">
                {icon}
                {label}
            </div>
            <span className="text-sm font-medium text-gray-900 text-right max-w-[60%] truncate">
                {value || "—"}
            </span>
        </div>
    );
}

function ActivityRow({ item }: { item: ActivityItem }) {
    const config = {
        login: { icon: <ShieldCheck className="w-4 h-4" />, color: "bg-emerald-100 text-emerald-700" },
        venda: { icon: <FileText className="w-4 h-4" />, color: "bg-violet-100 text-violet-700" },
        export: { icon: <FileText className="w-4 h-4" />, color: "bg-blue-100 text-blue-700" },
        edicao: { icon: <Pencil className="w-4 h-4" />, color: "bg-amber-100 text-amber-700" },
        seguranca: { icon: <Lock className="w-4 h-4" />, color: "bg-rose-100 text-rose-700" },
    }[item.tipo];

    return (
        <div className="flex items-center gap-3 py-3 border-b last:border-0 border-gray-100">
            <div className={`p-2 rounded-lg ${config.color}`}>{config.icon}</div>
            <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">{item.descricao}</p>
                <p className="text-xs text-gray-400">{fmtDateTime(item.data)}</p>
            </div>
        </div>
    );
}

function SessionRow({
    session,
    onTerminate,
}: {
    session: SessionInfo;
    onTerminate: (id: string) => void;
}) {
    return (
        <div className="flex items-center gap-3 py-3 border-b last:border-0 border-gray-100">
            <div className="p-2 rounded-lg bg-gray-100 text-gray-600">
                <Smartphone className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-gray-900 truncate">{session.dispositivo}</p>
                    {session.atual && (
                        <Badge className="bg-emerald-100 text-emerald-700 border-0 text-[10px] px-1.5 py-0">
                            Actual
                        </Badge>
                    )}
                </div>
                <p className="text-xs text-gray-400 truncate">
                    {session.ip} · {session.localizacao} · {fmtDateTime(session.ultimoAcesso)}
                </p>
            </div>
            {!session.atual && (
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onTerminate(session.id)}
                    className="text-rose-600 hover:bg-rose-50 h-8"
                >
                    <LogOut className="w-3.5 h-3.5 mr-1" />
                    Sair
                </Button>
            )}
        </div>
    );
}

/* -------------------------------------------------------------------------- */
/*                                  Component                                 */
/* -------------------------------------------------------------------------- */

export default function Perfil() {
    const user = useAuthStore();

    /* ---------------------------- Derived identity --------------------------- */

    const userId = user?.user?.id_user ?? "anon";
    const fallbackName = user?.user?.name ?? "Utilizador EKO";
    const fallbackEmail = user?.user?.email ?? "utilizador@eko.ao";

    /* --------------------------------- State -------------------------------- */

    const [profile, setProfile] = useState<ProfileData>(() => {
        try {
            const raw = localStorage.getItem(STORAGE_KEY(userId));
            if (raw) return JSON.parse(raw);
        } catch {
            /* ignore */
        }
        return {
            id: userId,
            nome: fallbackName,
            email: fallbackEmail,
            telefone: "+244 923 456 789",
            nif: "5003862524",
            cargo: "Operador de Vendas",
            endereco: "Rua Bairro Tala Hady, Nº A",
            cidade: "Luanda",
            pais: "Angola",
            bio: "",
            criadoEm: new Date().toISOString(),
        };
    });

    const [preferences, setPreferences] = useState<Preferences>(() => {
        try {
            const raw = localStorage.getItem(PREF_KEY(userId));
            if (raw) return JSON.parse(raw);
        } catch {
            /* ignore */
        }
        return {
            idioma: "pt",
            tema: "system",
            notificacoesEmail: true,
            notificacoesPush: false,
            resumoSemanal: true,
            alertasStock: true,
            doisFatores: false,
        };
    });

    const [isEditing, setIsEditing] = useState(false);
    const [draft, setDraft] = useState<ProfileData>(profile);
    const [isSaving, setIsSaving] = useState(false);

    const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

    const [activeTab, setActiveTab] = useState<"dados" | "seguranca" | "preferencias" | "atividade">(
        "dados",
    );

    /* ------------------------------- Sessions ------------------------------- */

    const [sessions, setSessions] = useState<SessionInfo[]>(() => [
        {
            id: "sess-current",
            dispositivo: "Este dispositivo",
            ip: "197.229.x.x",
            localizacao: "Luanda, Angola",
            ultimoAcesso: new Date().toISOString(),
            atual: true,
        },
        {
            id: "sess-2",
            dispositivo: "Chrome · Windows",
            ip: "41.221.x.x",
            localizacao: "Benguela, Angola",
            ultimoAcesso: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(),
            atual: false,
        },
    ]);

    /* ------------------------------- Activity ------------------------------- */

    const activity: ActivityItem[] = useMemo(
        () => [
            {
                id: "a1",
                tipo: "login",
                descricao: "Sessão iniciada com sucesso",
                data: new Date().toISOString(),
            },
            {
                id: "a2",
                tipo: "venda",
                descricao: "Registou 12 vendas hoje",
                data: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
            },
            {
                id: "a3",
                tipo: "export",
                descricao: "Exportou relatório SAF-T de Setembro",
                data: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
            },
            {
                id: "a4",
                tipo: "edicao",
                descricao: "Actualizou dados do perfil",
                data: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
            },
        ],
        [],
    );

    /* ------------------------------- Persistence ---------------------------- */

    useEffect(() => {
        if (!isEditing) setDraft(profile);
    }, [profile, isEditing]);

    const persistProfile = (next: ProfileData) => {
        try {
            localStorage.setItem(STORAGE_KEY(userId), JSON.stringify(next));
        } catch {
            /* ignore */
        }
    };

    const persistPreferences = (next: Preferences) => {
        try {
            localStorage.setItem(PREF_KEY(userId), JSON.stringify(next));
        } catch {
            /* ignore */
        }
    };

    /* -------------------------------- Handlers ------------------------------ */

    const handleStartEdit = () => {
        setDraft(profile);
        setIsEditing(true);
    };

    const handleCancelEdit = () => {
        setDraft(profile);
        setIsEditing(false);
    };

    const validateProfile = (p: ProfileData): string | null => {
        if (!p.nome.trim() || p.nome.trim().length < 3) return "Nome demasiado curto";
        if (!isValidEmail(p.email)) return "Email inválido";
        if (p.telefone && !isValidPhone(p.telefone)) return "Telefone inválido";
        if (p.nif && !/^\d{6,}$/.test(p.nif.replace(/\s/g, ""))) return "NIF deve conter apenas dígitos";
        return null;
    };

    const handleSaveProfile = async () => {
        const error = validateProfile(draft);
        if (error) {
            toast.error(error);
            return;
        }
        setIsSaving(true);
        await new Promise((r) => setTimeout(r, 600));
        setProfile(draft);
        persistProfile(draft);

        window.dispatchEvent(
            new CustomEvent("eko:avatar-updated", { detail: { id: userId } })
        );

        setIsSaving(false);
        setIsEditing(false);
        toast.success("Perfil actualizado com sucesso");
    };

    const handlePreferenceChange = <K extends keyof Preferences>(
        key: K,
        value: Preferences[K],
    ) => {
        const next = { ...preferences, [key]: value };
        setPreferences(next);
        persistPreferences(next);
    };

    const handleTerminateSession = (id: string) => {
        setSessions((prev) => prev.filter((s) => s.id !== id));
        toast.success("Sessão terminada");
    };

    const handleTerminateAll = () => {
        setSessions((prev) => prev.filter((s) => s.atual));
        toast.success("Todas as outras sessões foram terminadas");
    };

    const handleChangePassword = async (payload: {
        current: string;
        next: string;
        confirm: string;
    }): Promise<boolean> => {
        if (!payload.current) {
            toast.error("Informe a palavra-passe actual");
            return false;
        }
        if (payload.next.length < 8) {
            toast.error("A nova palavra-passe deve ter pelo menos 8 caracteres");
            return false;
        }
        if (!/[A-Z]/.test(payload.next) || !/[0-9]/.test(payload.next)) {
            toast.error("A palavra-passe deve conter maiúscula e número");
            return false;
        }
        if (payload.next !== payload.confirm) {
            toast.error("As palavras-passe não coincidem");
            return false;
        }
        await new Promise((r) => setTimeout(r, 700));
        toast.success("Palavra-passe alterada com sucesso");
        return true;
    };

    const handleDeleteAccount = async () => {
        await new Promise((r) => setTimeout(r, 800));
        localStorage.removeItem(STORAGE_KEY(userId));
        localStorage.removeItem(PREF_KEY(userId));
        toast.success("Conta eliminada. A redireccionar…");
        setDeleteDialogOpen(false);
    };

    const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (file.size > 2 * 1024 * 1024) {
            toast.error("A imagem deve ter menos de 2 MB");
            return;
        }
        const reader = new FileReader();
        reader.onload = () => {
            const url = reader.result as string;
            const next = { ...profile, avatarUrl: url };
            setProfile(next);
            persistProfile(next);

            window.dispatchEvent(new CustomEvent("eko:avatar-updated", { detail: { id: userId } })
            );
            toast.success("Avatar actualizado");
        };
        reader.readAsDataURL(file);
    };

    /* -------------------------------- Render -------------------------------- */

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 p-4 md:p-6 space-y-6">
            {/* ------------------------------ Header ---------------------------- */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent flex items-center gap-2">
                        <User className="w-7 h-7 text-violet-600" />
                        Meu Perfil
                    </h1>
                    <p className="text-sm text-gray-500 mt-1 flex items-center gap-2">
                        <span className="inline-block w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                        Gerir os seus dados pessoais, segurança e preferências
                    </p>
                </div>
                <div className="flex flex-wrap gap-2">
                    {!isEditing ? (
                        <Button
                            onClick={handleStartEdit}
                            className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white shadow-lg shadow-violet-200"
                        >
                            <Pencil className="w-4 h-4 mr-2" />
                            Editar Perfil
                        </Button>
                    ) : (
                        <>
                            <Button variant="outline" onClick={handleCancelEdit} disabled={isSaving}>
                                <X className="w-4 h-4 mr-2" />
                                Cancelar
                            </Button>
                            <Button
                                onClick={handleSaveProfile}
                                disabled={isSaving}
                                className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white shadow-lg shadow-violet-200"
                            >
                                {isSaving ? (
                                    <LoaderCircle className="w-4 h-4 mr-2 animate-spin" />
                                ) : (
                                    <Save className="w-4 h-4 mr-2" />
                                )}
                                {isSaving ? "A guardar…" : "Guardar"}
                            </Button>
                        </>
                    )}
                </div>
            </div>

            {/* ------------------------------ Hero card ------------------------- */}
            <Card className="border-0 shadow-lg overflow-hidden">
                <div className="h-28 bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600" />
                <CardContent className="pt-0">
                    <div className="flex flex-col sm:flex-row sm:items-end gap-4 -mt-12">
                        <div className="relative">
                            <Avatar className="w-24 h-24 ring-4 ring-white shadow-lg">
                                {profile.avatarUrl ? (
                                    <AvatarImage src={profile.avatarUrl} alt={profile.nome} />
                                ) : null}
                                <AvatarFallback className="bg-violet-100 text-violet-700 text-2xl font-bold">
                                    {initials(profile.nome) || "EK"}
                                </AvatarFallback>
                            </Avatar>
                            <label className="absolute bottom-0 right-0 p-1.5 rounded-full bg-white shadow-md cursor-pointer hover:bg-gray-50 transition">
                                <Camera className="w-4 h-4 text-violet-600" />
                                <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={handleAvatarUpload}
                                />
                            </label>
                        </div>
                        <div className="flex-1 pb-2">
                            <h2 className="text-xl font-bold text-gray-900">{profile.nome}</h2>
                            <p className="text-sm text-gray-500 flex items-center gap-2">
                                <Mail className="w-3.5 h-3.5" />
                                {profile.email}
                            </p>
                            <div className="flex flex-wrap gap-2 mt-2">
                                <Badge className="bg-violet-100 text-violet-700 border-0">
                                    {profile.cargo}
                                </Badge>
                                <Badge className="bg-emerald-100 text-emerald-700 border-0">
                                    <CheckCircle2 className="w-3 h-3 mr-1" />
                                    Conta verificada
                                </Badge>
                                {preferences.doisFatores && (
                                    <Badge className="bg-blue-100 text-blue-700 border-0">
                                        <ShieldCheck className="w-3 h-3 mr-1" />
                                        2FA activo
                                    </Badge>
                                )}
                            </div>
                        </div>
                        <div className="pb-2 text-right hidden sm:block">
                            <p className="text-xs text-gray-400">Membro desde</p>
                            <p className="text-sm font-medium text-gray-700">
                                {fmtDateTime(profile.criadoEm).split(",")[0]}
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* ------------------------------ Tabs ------------------------------ */}
            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as typeof activeTab)}>
                <TabsList className="grid grid-cols-4 w-full max-w-2xl bg-white border shadow-sm rounded-xl p-1">
                    <TabsTrigger
                        value="dados"
                        className="rounded-lg data-[state=active]:bg-violet-600 data-[state=active]:text-white"
                    >
                        <User className="w-4 h-4 mr-2" />
                        Dados
                    </TabsTrigger>
                    <TabsTrigger
                        value="seguranca"
                        className="rounded-lg data-[state=active]:bg-violet-600 data-[state=active]:text-white"
                    >
                        <ShieldCheck className="w-4 h-4 mr-2" />
                        Segurança
                    </TabsTrigger>
                    <TabsTrigger
                        value="preferencias"
                        className="rounded-lg data-[state=active]:bg-violet-600 data-[state=active]:text-white"
                    >
                        <Palette className="w-4 h-4 mr-2" />
                        Preferências
                    </TabsTrigger>
                    <TabsTrigger
                        value="atividade"
                        className="rounded-lg data-[state=active]:bg-violet-600 data-[state=active]:text-white"
                    >
                        <Clock className="w-4 h-4 mr-2" />
                        Atividade
                    </TabsTrigger>
                </TabsList>

                {/* ============================== DADOS ========================== */}
                <TabsContent value="dados" className="mt-4 space-y-4">
                    <Card className="border-0 shadow-lg">
                        <CardHeader className="bg-gradient-to-r from-violet-50 to-purple-50 border-b">
                            <SectionHeader
                                icon={<User className="w-5 h-5" />}
                                title="Informação Pessoal"
                                description="Estes dados são usados nas faturas e relatórios."
                            />
                        </CardHeader>
                        <CardContent className="p-6 space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <ProfileInput
                                    label="Nome completo"
                                    icon={<User className="w-3.5 h-3.5" />}
                                    value={isEditing ? draft.nome : profile.nome}
                                    disabled={!isEditing}
                                    onChange={(v) => setDraft((d) => ({ ...d, nome: v }))}
                                />
                                <ProfileInput
                                    label="Email"
                                    icon={<Mail className="w-3.5 h-3.5" />}
                                    type="email"
                                    value={isEditing ? draft.email : profile.email}
                                    disabled={!isEditing}
                                    onChange={(v) => setDraft((d) => ({ ...d, email: v }))}
                                />
                                <ProfileInput
                                    label="Telefone"
                                    icon={<Phone className="w-3.5 h-3.5" />}
                                    value={isEditing ? draft.telefone : profile.telefone}
                                    disabled={!isEditing}
                                    onChange={(v) => setDraft((d) => ({ ...d, telefone: v }))}
                                />
                                <ProfileInput
                                    label="NIF"
                                    icon={<Building2 className="w-3.5 h-3.5" />}
                                    value={isEditing ? draft.nif : profile.nif}
                                    disabled={!isEditing}
                                    onChange={(v) => setDraft((d) => ({ ...d, nif: v }))}
                                />
                                <ProfileInput
                                    label="Cargo"
                                    icon={<FileText className="w-3.5 h-3.5" />}
                                    value={isEditing ? draft.cargo : profile.cargo}
                                    disabled={!isEditing}
                                    onChange={(v) => setDraft((d) => ({ ...d, cargo: v }))}
                                />
                                <ProfileInput
                                    label="Endereço"
                                    icon={<MapPin className="w-3.5 h-3.5" />}
                                    value={isEditing ? draft.endereco : profile.endereco}
                                    disabled={!isEditing}
                                    onChange={(v) => setDraft((d) => ({ ...d, endereco: v }))}
                                />
                                <ProfileInput
                                    label="Cidade"
                                    value={isEditing ? draft.cidade : profile.cidade}
                                    disabled={!isEditing}
                                    onChange={(v) => setDraft((d) => ({ ...d, cidade: v }))}
                                />
                                <ProfileInput
                                    label="País"
                                    value={isEditing ? draft.pais : profile.pais}
                                    disabled={!isEditing}
                                    onChange={(v) => setDraft((d) => ({ ...d, pais: v }))}
                                />
                            </div>

                            <div>
                                <Label className="text-xs font-medium text-gray-500">Biografia</Label>
                                <textarea
                                    disabled={!isEditing}
                                    value={isEditing ? draft.bio : profile.bio}
                                    onChange={(e) => setDraft((d) => ({ ...d, bio: e.target.value }))}
                                    placeholder="Uma breve descrição sobre você…"
                                    rows={3}
                                    className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 disabled:bg-gray-50 disabled:text-gray-500 resize-none"
                                />
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* =========================== SEGURANÇA ========================== */}
                <TabsContent value="seguranca" className="mt-4 space-y-4">
                    <Card className="border-0 shadow-lg">
                        <CardHeader className="bg-gradient-to-r from-violet-50 to-purple-50 border-b">
                            <SectionHeader
                                icon={<Lock className="w-5 h-5" />}
                                title="Palavra-passe"
                                description="Recomendamos alterar a palavra-passe a cada 90 dias."
                            />
                        </CardHeader>
                        <CardContent className="p-6 space-y-4">
                            <FieldRow
                                label="Última alteração"
                                value="Há 42 dias"
                                icon={<KeyRound className="w-3.5 h-3.5" />}
                            />
                            <FieldRow
                                label="Autenticação em dois passos"
                                value={preferences.doisFatores ? "Activada" : "Desactivada"}
                                icon={<ShieldCheck className="w-3.5 h-3.5" />}
                            />
                            <div className="flex flex-wrap gap-2 pt-2">
                                <Button
                                    variant="outline"
                                    className="border-violet-200 text-violet-700 hover:bg-violet-50"
                                    onClick={() => setPasswordDialogOpen(true)}
                                >
                                    <KeyRound className="w-4 h-4 mr-2" />
                                    Alterar palavra-passe
                                </Button>
                                <Button
                                    variant="outline"
                                    className={`${preferences.doisFatores
                                        ? "border-rose-200 text-rose-700 hover:bg-rose-50"
                                        : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                                        }`}
                                    onClick={() =>
                                        handlePreferenceChange("doisFatores", !preferences.doisFatores)
                                    }
                                >
                                    <ShieldCheck className="w-4 h-4 mr-2" />
                                    {preferences.doisFatores ? "Desactivar 2FA" : "Activar 2FA"}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-0 shadow-lg">
                        <CardHeader className="bg-gradient-to-r from-violet-50 to-purple-50 border-b flex flex-row items-center justify-between">
                            <SectionHeader
                                icon={<Smartphone className="w-5 h-5" />}
                                title="Sessões Activas"
                                description="Dispositivos com sessão iniciada na sua conta."
                            />
                            {sessions.length > 1 && (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={handleTerminateAll}
                                    className="border-rose-200 text-rose-700 hover:bg-rose-50"
                                >
                                    <LogOut className="w-4 h-4 mr-2" />
                                    Terminar todas
                                </Button>
                            )}
                        </CardHeader>
                        <CardContent className="p-6">
                            {sessions.map((s) => (
                                <SessionRow key={s.id} session={s} onTerminate={handleTerminateSession} />
                            ))}
                        </CardContent>
                    </Card>

                    <Card className="border-0 shadow-lg border-l-4 border-l-rose-500">
                        <CardHeader>
                            <SectionHeader
                                icon={<AlertTriangle className="w-5 h-5 text-rose-600" />}
                                title="Zona de Perigo"
                                description="Acções irreversíveis relacionadas com a sua conta."
                            />
                        </CardHeader>
                        <CardContent className="p-6 pt-0">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl bg-rose-50/60 border border-rose-100 p-4">
                                <div>
                                    <p className="text-sm font-medium text-rose-900">Eliminar conta</p>
                                    <p className="text-xs text-rose-600">
                                        Todos os dados, histórico e preferências serão removidos permanentemente.
                                    </p>
                                </div>
                                <Button
                                    variant="outline"
                                    onClick={() => setDeleteDialogOpen(true)}
                                    className="border-rose-300 text-rose-700 hover:bg-rose-100"
                                >
                                    <Trash2 className="w-4 h-4 mr-2" />
                                    Eliminar
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* ========================== PREFERÊNCIAS ======================== */}
                <TabsContent value="preferencias" className="mt-4 space-y-4">
                    <Card className="border-0 shadow-lg">
                        <CardHeader className="bg-gradient-to-r from-violet-50 to-purple-50 border-b">
                            <SectionHeader
                                icon={<Globe className="w-5 h-5" />}
                                title="Idioma e Aparência"
                            />
                        </CardHeader>
                        <CardContent className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Label className="text-xs font-medium text-gray-500">Idioma</Label>
                                <Select
                                    value={preferences.idioma}
                                    onValueChange={(v) =>
                                        handlePreferenceChange("idioma", v as Preferences["idioma"])
                                    }
                                >
                                    <SelectTrigger className="mt-1">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {IDIOMAS.map((i) => (
                                            <SelectItem key={i.value} value={i.value}>
                                                {i.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label className="text-xs font-medium text-gray-500">Tema</Label>
                                <Select
                                    value={preferences.tema}
                                    onValueChange={(v) =>
                                        handlePreferenceChange("tema", v as Preferences["tema"])
                                    }
                                >
                                    <SelectTrigger className="mt-1">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {TEMAS.map((t) => (
                                            <SelectItem key={t.value} value={t.value}>
                                                {t.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-0 shadow-lg">
                        <CardHeader className="bg-gradient-to-r from-violet-50 to-purple-50 border-b">
                            <SectionHeader
                                icon={<Bell className="w-5 h-5" />}
                                title="Notificações"
                                description="Escolha como deseja ser notificado."
                            />
                        </CardHeader>
                        <CardContent className="p-6 divide-y divide-gray-100">
                            <PrefToggle
                                label="Notificações por email"
                                description="Receba alertas importantes no seu email."
                                checked={preferences.notificacoesEmail}
                                onChange={(v) => handlePreferenceChange("notificacoesEmail", v)}
                            />
                            <PrefToggle
                                label="Notificações push"
                                description="Alertas no navegador em tempo real."
                                checked={preferences.notificacoesPush}
                                onChange={(v) => handlePreferenceChange("notificacoesPush", v)}
                            />
                            <PrefToggle
                                label="Resumo semanal"
                                description="Receba um resumo das vendas toda segunda-feira."
                                checked={preferences.resumoSemanal}
                                onChange={(v) => handlePreferenceChange("resumoSemanal", v)}
                            />
                            <PrefToggle
                                label="Alertas de stock"
                                description="Notificações quando um produto estiver em baixa."
                                checked={preferences.alertasStock}
                                onChange={(v) => handlePreferenceChange("alertasStock", v)}
                            />
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* =========================== ATIVIDADE ========================== */}
                <TabsContent value="atividade" className="mt-4 space-y-4">
                    <Card className="border-0 shadow-lg">
                        <CardHeader className="bg-gradient-to-r from-violet-50 to-purple-50 border-b">
                            <SectionHeader
                                icon={<Clock className="w-5 h-5" />}
                                title="Actividade Recente"
                                description="Últimas acções registadas na sua conta."
                            />
                        </CardHeader>
                        <CardContent className="p-6">
                            {activity.map((item) => (
                                <ActivityRow key={item.id} item={item} />
                            ))}
                        </CardContent>
                    </Card>

                    <Card className="border-0 shadow-lg">
                        <CardHeader className="bg-gradient-to-r from-violet-50 to-purple-50 border-b">
                            <SectionHeader
                                icon={<Calendar className="w-5 h-5" />}
                                title="Resumo da Conta"
                            />
                        </CardHeader>
                        <CardContent className="p-6">
                            <FieldRow label="Membro desde" value={fmtDateTime(profile.criadoEm)} />
                            <FieldRow label="Sessões activas" value={String(sessions.length)} />
                            <FieldRow
                                label="2FA"
                                value={preferences.doisFatores ? "Activado" : "Desactivado"}
                            />
                            <FieldRow label="Idioma" value={IDIOMAS.find((i) => i.value === preferences.idioma)?.label ?? "—"} />
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>

            {/* --------------------------- Password dialog ---------------------- */}
            <PasswordDialog
                open={passwordDialogOpen}
                onClose={() => setPasswordDialogOpen(false)}
                onSubmit={handleChangePassword}
            />

            {/* ---------------------------- Delete dialog ---------------------- */}
            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-rose-700">
                            <AlertTriangle className="w-5 h-5" />
                            Eliminar conta
                        </DialogTitle>
                        <DialogDescription>
                            Esta acção é permanente e não pode ser desfeita. Todos os seus dados serão
                            removidos.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="rounded-xl bg-rose-50 border border-rose-100 p-4 text-sm text-rose-800">
                        <p className="font-medium mb-1">O que será removido:</p>
                        <ul className="list-disc list-inside space-y-0.5 text-rose-700">
                            <li>Dados pessoais e de contacto</li>
                            <li>Preferências e histórico de actividade</li>
                            <li>Sessões activas em todos os dispositivos</li>
                        </ul>
                    </div>
                    <DialogFooter className="gap-2">
                        <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
                            Cancelar
                        </Button>
                        <Button
                            onClick={handleDeleteAccount}
                            className="bg-rose-600 hover:bg-rose-700 text-white"
                        >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Eliminar definitivamente
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}

/* -------------------------------------------------------------------------- */
/*                            Reusable sub-fields                             */
/* -------------------------------------------------------------------------- */

function ProfileInput({
    label,
    value,
    onChange,
    disabled,
    type = "text",
    icon,
}: {
    label: string;
    value: string;
    onChange: (v: string) => void;
    disabled?: boolean;
    type?: string;
    icon?: React.ReactNode;
}) {
    return (
        <div>
            <Label className="text-xs font-medium text-gray-500 flex items-center gap-1.5">
                {icon}
                {label}
            </Label>
            <Input
                type={type}
                value={value}
                disabled={disabled}
                onChange={(e) => onChange(e.target.value)}
                className="mt-1 disabled:bg-gray-50 disabled:text-gray-500"
            />
        </div>
    );
}

function PrefToggle({
    label,
    description,
    checked,
    onChange,
}: {
    label: string;
    description?: string;
    checked: boolean;
    onChange: (v: boolean) => void;
}) {
    return (
        <div className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
            <div>
                <p className="text-sm font-medium text-gray-900">{label}</p>
                {description && <p className="text-xs text-gray-500">{description}</p>}
            </div>
            <Switch checked={checked} onCheckedChange={onChange} />
        </div>
    );
}

/* -------------------------------------------------------------------------- */
/*                             Password dialog                                */
/* -------------------------------------------------------------------------- */

function PasswordDialog({
    open,
    onClose,
    onSubmit,
}: {
    open: boolean;
    onClose: () => void;
    onSubmit: (p: { current: string; next: string; confirm: string }) => Promise<boolean>;
}) {
    const [current, setCurrent] = useState("");
    const [next, setNext] = useState("");
    const [confirm, setConfirm] = useState("");
    const [showCurrent, setShowCurrent] = useState(false);
    const [showNext, setShowNext] = useState(false);
    const [busy, setBusy] = useState(false);

    const reset = () => {
        setCurrent("");
        setNext("");
        setConfirm("");
        setShowCurrent(false);
        setShowNext(false);
        setBusy(false);
    };

    const handleClose = () => {
        if (busy) return;
        reset();
        onClose();
    };

    const handleSubmit = async () => {
        setBusy(true);
        const ok = await onSubmit({ current, next, confirm });
        setBusy(false);
        if (ok) {
            reset();
            onClose();
        }
    };

    const strength = useMemo(() => {
        let s = 0;
        if (next.length >= 8) s++;
        if (/[A-Z]/.test(next)) s++;
        if (/[a-z]/.test(next)) s++;
        if (/\d/.test(next)) s++;
        if (/[^A-Za-z0-9]/.test(next)) s++;
        return s;
    }, [next]);

    const strengthLabel = ["Muito fraca", "Fraca", "Média", "Boa", "Forte", "Excelente"][strength];
    const strengthColor = [
        "bg-rose-500",
        "bg-rose-500",
        "bg-amber-500",
        "bg-amber-500",
        "bg-emerald-500",
        "bg-emerald-600",
    ][strength];

    return (
        <Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <KeyRound className="w-5 h-5 text-violet-600" />
                        Alterar palavra-passe
                    </DialogTitle>
                    <DialogDescription>
                        Escolha uma palavra-passe forte e única para proteger a sua conta.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-3 py-2">
                    <div className="relative">
                        <Label className="text-xs font-medium text-gray-500">Palavra-passe actual</Label>
                        <Input
                            type={showCurrent ? "text" : "password"}
                            value={current}
                            onChange={(e) => setCurrent(e.target.value)}
                            className="mt-1 pr-10"
                            placeholder="••••••••"
                        />
                        <button
                            type="button"
                            onClick={() => setShowCurrent((v) => !v)}
                            className="absolute right-3 top-8 text-gray-400 hover:text-gray-600"
                        >
                            {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                    </div>

                    <div className="relative">
                        <Label className="text-xs font-medium text-gray-500">Nova palavra-passe</Label>
                        <Input
                            type={showNext ? "text" : "password"}
                            value={next}
                            onChange={(e) => setNext(e.target.value)}
                            className="mt-1 pr-10"
                            placeholder="Mínimo 8 caracteres"
                        />
                        <button
                            type="button"
                            onClick={() => setShowNext((v) => !v)}
                            className="absolute right-3 top-8 text-gray-400 hover:text-gray-600"
                        >
                            {showNext ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                    </div>

                    {next.length > 0 && (
                        <div className="space-y-1">
                            <div className="flex gap-1">
                                {Array.from({ length: 5 }).map((_, i) => (
                                    <div
                                        key={i}
                                        className={`h-1 flex-1 rounded-full ${i < strength ? strengthColor : "bg-gray-200"
                                            }`}
                                    />
                                ))}
                            </div>
                            <p className="text-xs text-gray-500">
                                Força: <span className="font-medium">{strengthLabel}</span>
                            </p>
                        </div>
                    )}

                    <div>
                        <Label className="text-xs font-medium text-gray-500">Confirmar</Label>
                        <Input
                            type="password"
                            value={confirm}
                            onChange={(e) => setConfirm(e.target.value)}
                            className="mt-1"
                            placeholder="Repita a nova palavra-passe"
                        />
                    </div>

                    <div className="rounded-lg bg-gray-50 border border-gray-100 p-3 text-xs text-gray-600">
                        <p className="font-medium mb-1 text-gray-700">Requisitos:</p>
                        <ul className="space-y-0.5">
                            <li className={next.length >= 8 ? "text-emerald-600" : ""}>
                                • Pelo menos 8 caracteres
                            </li>
                            <li className={/[A-Z]/.test(next) ? "text-emerald-600" : ""}>
                                • Uma letra maiúscula
                            </li>
                            <li className={/\d/.test(next) ? "text-emerald-600" : ""}>
                                • Um número
                            </li>
                        </ul>
                    </div>
                </div>

                <DialogFooter className="gap-2">
                    <Button variant="outline" onClick={handleClose} disabled={busy}>
                        Cancelar
                    </Button>
                    <Button
                        onClick={handleSubmit}
                        disabled={busy}
                        className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white"
                    >
                        {busy ? (
                            <LoaderCircle className="w-4 h-4 mr-2 animate-spin" />
                        ) : (
                            <Save className="w-4 h-4 mr-2" />
                        )}
                        Guardar
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}