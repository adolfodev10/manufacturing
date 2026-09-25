import { useEffect, useMemo, useState } from "react";
import {
    User, Mail, Phone, Building2, MapPin, Lock, Eye, EyeOff, Save,
    ShieldCheck, Globe, Palette, Clock, Trash2,
    CheckCircle2, AlertTriangle, Camera, KeyRound, LoaderCircle,
    Pencil, X, FileText,
} from "lucide-react";
import { toast } from "sonner";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

import { useAuthStore } from "@/modules/services/store/auth-store";
import { userRoutes } from "@/modules/services/api/user";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const fmtDateTime = (iso: string | undefined) => {
    if (!iso) return "—";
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

/* ── Componentes auxiliares (mantém iguais) ─────────────── */
function SectionHeader({ icon, title, description }: { icon: React.ReactNode; title: string; description?: string }) {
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

function FieldRow({ label, value, icon }: { label: string; value: string; icon?: React.ReactNode }) {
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

function ProfileInput({ label, value, onChange, disabled, type = "text", icon }: {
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
    const strengthColor = ["bg-rose-500", "bg-rose-500", "bg-amber-500", "bg-amber-500", "bg-emerald-500", "bg-emerald-600"][strength];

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
                        <Label className="text-xs font-medium text-gray-500">Palavra-passe atual</Label>
                        <Input
                            type={showCurrent ? "text" : "password"}
                            value={current}
                            onChange={(e) => setCurrent(e.target.value)}
                            className="mt-1 pr-10"
                            placeholder="••••••••"
                        />
                        <button type="button" onClick={() => setShowCurrent((v) => !v)} className="absolute right-3 top-8 text-gray-400 hover:text-gray-600">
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
                        <button type="button" onClick={() => setShowNext((v) => !v)} className="absolute right-3 top-8 text-gray-400 hover:text-gray-600">
                            {showNext ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                    </div>

                    {next.length > 0 && (
                        <div className="space-y-1">
                            <div className="flex gap-1">
                                {Array.from({ length: 5 }).map((_, i) => (
                                    <div key={i} className={`h-1 flex-1 rounded-full ${i < strength ? strengthColor : "bg-gray-200"}`} />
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
                            <li className={next.length >= 8 ? "text-emerald-600" : ""}>• Pelo menos 8 caracteres</li>
                            <li className={/[A-Z]/.test(next) ? "text-emerald-600" : ""}>• Uma letra maiúscula</li>
                            <li className={/\d/.test(next) ? "text-emerald-600" : ""}>• Um número</li>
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
                        {busy ? <LoaderCircle className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                        Guardar
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

/* ── Página principal ──────────────────────────────────── */
export default function Perfil() {
    const queryClient = useQueryClient();
    const { user } = useAuthStore();
    const userId = user?.id_user ?? "";
    const userRole = user?.role ?? "OPERADOR";

    const [isEditing, setIsEditing] = useState(false);
    const [draft, setDraft] = useState({
        name: user?.name ?? "",
        email: user?.email ?? "",
        telefone: "",
        nif: "",
        cargo: "",
        endereco: "",
        cidade: "Luanda",
        pais: "Angola",
        bio: "",
        avatarUrl: "",
    });

    const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [activeTab, setActiveTab] = useState<"dados" | "seguranca" | "preferencias" | "atividade">("dados");

    /* ── Query: dados do utilizador (se existir endpoint) ── */
    const { data: userData } = useQuery({
        queryKey: ["user", userId],
        queryFn: async () => {
            // Ajusta ao endpoint real. Se só existir getAllUser, filtra por id.
            const response = await userRoutes.getAllUser();
            const list = Array.isArray(response) ? response : response?.users ?? [];
            return list.find((u: any) => u.id_user === userId) ?? null;
        },
        enabled: !!userId,
    });

    /* ── Sync draft com dados reais ─────────────────────── */
    useEffect(() => {
        if (userData) {
            setDraft({
                name: userData.name ?? "",
                email: userData.email ?? "",
                telefone: userData.telefone ?? "",
                nif: userData.nif ?? "",
                cargo: userData.cargo ?? "",
                endereco: userData.endereco ?? "",
                cidade: userData.cidade ?? "Luanda",
                pais: userData.pais ?? "Angola",
                bio: userData.bio ?? "",
                avatarUrl: userData.avatarUrl ?? "",
            });
        }
    }, [userData]);

    /* ── Mutation: atualizar perfil ─────────────────────── */
    const updateProfile = useMutation({
        mutationFn: async (payload: typeof draft) => {
            return await userRoutes.editUser(userId, payload);
        },
        onSuccess: async () => {
            toast.success("Perfil atualizado com sucesso!");
            await queryClient.invalidateQueries({ queryKey: ["user", userId] });
            setIsEditing(false);
        },
        onError: (error: any) => {
            const msg = error?.response?.data?.message || error?.response?.data?.error || "Erro ao guardar perfil";
            toast.error(msg, { duration: 8000 });
        },
    });

    /* ── Mutation: alterar password ─────────────────────── */
    const changePassword = useMutation({
        mutationFn: async (payload: { current: string; next: string }) => {
            return await userRoutes.editUser(userId, payload);
        },
    });

    /* ── Mutation: eliminar conta ───────────────────────── */
    const deleteAccount = useMutation({
        mutationFn: async () => {
            return await userRoutes.deleteUser(userId);
        },
        onSuccess: () => {
            toast.success("Conta eliminada.");
            // logout / redirect
            window.location.href = "/login";
        },
        onError: (error: any) => {
            const msg = error?.response?.data?.message || "Erro ao eliminar conta";
            toast.error(msg);
        },
    });

    /* ── Validar e guardar perfil ───────────────────────── */
    const handleSaveProfile = () => {
        if (!draft.name.trim() || draft.name.trim().length < 3) {
            toast.error("Nome demasiado curto");
            return;
        }
        if (!isValidEmail(draft.email)) {
            toast.error("Email inválido");
            return;
        }
        if (draft.telefone && !isValidPhone(draft.telefone)) {
            toast.error("Telefone inválido");
            return;
        }
        updateProfile.mutate(draft);
    };

    /* ── Alterar password ───────────────────────────────── */
    const handleChangePassword = async (p: { current: string; next: string; confirm: string }): Promise<boolean> => {
        if (!p.current) {
            toast.error("Informe a palavra-passe atual");
            return false;
        }
        if (p.next.length < 8) {
            toast.error("A nova palavra-passe deve ter pelo menos 8 caracteres");
            return false;
        }
        if (!/[A-Z]/.test(p.next) || !/[0-9]/.test(p.next)) {
            toast.error("A palavra-passe deve conter maiúscula e número");
            return false;
        }
        if (p.next !== p.confirm) {
            toast.error("As palavras-passe não coincidem");
            return false;
        }
        try {
            await changePassword.mutateAsync({ current: p.current, next: p.next });
            toast.success("Palavra-passe alterada com sucesso");
            return true;
        } catch (error: any) {
            const msg = error?.response?.data?.message || "Erro ao alterar palavra-passe";
            toast.error(msg);
            return false;
        }
    };

    /* ── Upload de avatar (só preview local) ───────────── */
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
            setDraft((d) => ({ ...d, avatarUrl: url }));
            toast.info("Avatar pré-carregado. Clique em Guardar para confirmar.");
        };
        reader.readAsDataURL(file);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 p-4 md:p-6 space-y-6">
            {/* ── Cabeçalho ─────────────────────────────────── */}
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
                        <Button onClick={() => setIsEditing(true)} className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white shadow-lg shadow-violet-200">
                            <Pencil className="w-4 h-4 mr-2" />
                            Editar Perfil
                        </Button>
                    ) : (
                        <>
                            <Button variant="outline" onClick={() => setIsEditing(false)} disabled={updateProfile.isPending}>
                                <X className="w-4 h-4 mr-2" />
                                Cancelar
                            </Button>
                            <Button onClick={handleSaveProfile} disabled={updateProfile.isPending} className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white shadow-lg shadow-violet-200">
                                {updateProfile.isPending ? <LoaderCircle className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                                {updateProfile.isPending ? "A guardar…" : "Guardar"}
                            </Button>
                        </>
                    )}
                </div>
            </div>

            {/* ── Cartão de perfil ─────────────────────────── */}
            <Card className="border-0 shadow-lg overflow-hidden">
                <div className="h-28 bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600" />
                <CardContent className="pt-0">
                    <div className="flex flex-col sm:flex-row sm:items-end gap-4 -mt-12">
                        <div className="relative">
                            <Avatar className="w-24 h-24 ring-4 ring-white shadow-lg">
                                {draft.avatarUrl ? <AvatarImage src={draft.avatarUrl} alt={draft.name} /> : null}
                                <AvatarFallback className="bg-violet-100 text-violet-700 text-2xl font-bold">
                                    {initials(draft.name) || "EK"}
                                </AvatarFallback>
                            </Avatar>
                            {isEditing && (
                                <label className="absolute bottom-0 right-0 p-1.5 rounded-full bg-white shadow-md cursor-pointer hover:bg-gray-50 transition">
                                    <Camera className="w-4 h-4 text-violet-600" />
                                    <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
                                </label>
                            )}
                        </div>
                        <div className="flex-1 pb-2">
                            <h2 className="text-xl font-bold text-gray-900">{draft.name}</h2>
                            <p className="text-sm text-gray-500 flex items-center gap-2">
                                <Mail className="w-3.5 h-3.5" />
                                {draft.email}
                            </p>
                            <div className="flex flex-wrap gap-2 mt-2">
                                <Badge className="bg-violet-100 text-violet-700 border-0">{userRole}</Badge>
                                <Badge className="bg-emerald-100 text-emerald-700 border-0">
                                    <CheckCircle2 className="w-3 h-3 mr-1" />
                                    Conta verificada
                                </Badge>
                            </div>
                        </div>
                        <div className="pb-2 text-right hidden sm:block">
                            <p className="text-xs text-gray-400">Membro desde</p>
                            <p className="text-sm font-medium text-gray-700">
                                {fmtDateTime((user as any)?.created_at).split(",")[0]}
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* ── Tabs ─────────────────────────────────────── */}
            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as typeof activeTab)}>
                <TabsList className="grid grid-cols-4 w-full max-w-2xl bg-white border shadow-sm rounded-xl p-1">
                    <TabsTrigger value="dados" className="rounded-lg data-[state=active]:bg-violet-600 data-[state=active]:text-white">
                        <User className="w-4 h-4 mr-2" /> Dados
                    </TabsTrigger>
                    <TabsTrigger value="seguranca" className="rounded-lg data-[state=active]:bg-violet-600 data-[state=active]:text-white">
                        <ShieldCheck className="w-4 h-4 mr-2" /> Segurança
                    </TabsTrigger>
                    <TabsTrigger value="preferencias" className="rounded-lg data-[state=active]:bg-violet-600 data-[state=active]:text-white">
                        <Palette className="w-4 h-4 mr-2" /> Preferências
                    </TabsTrigger>
                    <TabsTrigger value="atividade" className="rounded-lg data-[state=active]:bg-violet-600 data-[state=active]:text-white">
                        <Clock className="w-4 h-4 mr-2" /> Atividade
                    </TabsTrigger>
                </TabsList>

                {/* ── Tab: Dados ─────────────────────────────── */}
                <TabsContent value="dados" className="mt-4 space-y-4">
                    <Card className="border-0 shadow-lg">
                        <CardHeader className="bg-gradient-to-r from-violet-50 to-purple-50 border-b">
                            <SectionHeader icon={<User className="w-5 h-5" />} title="Informação Pessoal" description="Estes dados são usados nas faturas e relatórios." />
                        </CardHeader>
                        <CardContent className="p-6 space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <ProfileInput label="Nome completo" icon={<User className="w-3.5 h-3.5" />} value={draft.name} disabled={!isEditing} onChange={(v) => setDraft((d) => ({ ...d, name: v }))} />
                                <ProfileInput label="Email" icon={<Mail className="w-3.5 h-3.5" />} type="email" value={draft.email} disabled={!isEditing} onChange={(v) => setDraft((d) => ({ ...d, email: v }))} />
                                <ProfileInput label="Telefone" icon={<Phone className="w-3.5 h-3.5" />} value={draft.telefone} disabled={!isEditing} onChange={(v) => setDraft((d) => ({ ...d, telefone: v }))} />
                                <ProfileInput label="NIF" icon={<Building2 className="w-3.5 h-3.5" />} value={draft.nif} disabled={!isEditing} onChange={(v) => setDraft((d) => ({ ...d, nif: v }))} />
                                <ProfileInput label="Cargo" icon={<FileText className="w-3.5 h-3.5" />} value={draft.cargo} disabled={!isEditing} onChange={(v) => setDraft((d) => ({ ...d, cargo: v }))} />
                                <ProfileInput label="Endereço" icon={<MapPin className="w-3.5 h-3.5" />} value={draft.endereco} disabled={!isEditing} onChange={(v) => setDraft((d) => ({ ...d, endereco: v }))} />
                                <ProfileInput label="Cidade" value={draft.cidade} disabled={!isEditing} onChange={(v) => setDraft((d) => ({ ...d, cidade: v }))} />
                                <ProfileInput label="País" value={draft.pais} disabled={!isEditing} onChange={(v) => setDraft((d) => ({ ...d, pais: v }))} />
                            </div>

                            <div>
                                <Label className="text-xs font-medium text-gray-500">Biografia</Label>
                                <textarea
                                    disabled={!isEditing}
                                    value={draft.bio}
                                    onChange={(e) => setDraft((d) => ({ ...d, bio: e.target.value }))}
                                    placeholder="Uma breve descrição sobre você…"
                                    rows={3}
                                    className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 disabled:bg-gray-50 disabled:text-gray-500 resize-none"
                                />
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* ── Tab: Segurança ─────────────────────────── */}
                <TabsContent value="seguranca" className="mt-4 space-y-4">
                    <Card className="border-0 shadow-lg">
                        <CardHeader className="bg-gradient-to-r from-violet-50 to-purple-50 border-b">
                            <SectionHeader icon={<Lock className="w-5 h-5" />} title="Palavra-passe" description="Recomendamos alterar a palavra-passe a cada 90 dias." />
                        </CardHeader>
                        <CardContent className="p-6 space-y-4">
                            <FieldRow label="Última alteração" value={fmtDateTime((user as any)?.updated_at)} icon={<KeyRound className="w-3.5 h-3.5" />} />
                            <div className="flex flex-wrap gap-2 pt-2">
                                <Button variant="outline" className="border-violet-200 text-violet-700 hover:bg-violet-50" onClick={() => setPasswordDialogOpen(true)}>
                                    <KeyRound className="w-4 h-4 mr-2" /> Alterar palavra-passe
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-0 shadow-lg border-l-4 border-l-rose-500">
                        <CardHeader>
                            <SectionHeader icon={<AlertTriangle className="w-5 h-5 text-rose-600" />} title="Zona de Perigo" description="Ações irreversíveis relacionadas com a sua conta." />
                        </CardHeader>
                        <CardContent className="p-6 pt-0">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl bg-rose-50/60 border border-rose-100 p-4">
                                <div>
                                    <p className="text-sm font-medium text-rose-900">Eliminar conta</p>
                                    <p className="text-xs text-rose-600">Todos os dados, histórico e preferências serão removidos permanentemente.</p>
                                </div>
                                <Button variant="outline" onClick={() => setDeleteDialogOpen(true)} className="border-rose-300 text-rose-700 hover:bg-rose-100">
                                    <Trash2 className="w-4 h-4 mr-2" /> Eliminar
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* ── Tab: Preferências ──────────────────────── */}
                <TabsContent value="preferencias" className="mt-4 space-y-4">
                    <Card className="border-0 shadow-lg">
                        <CardHeader className="bg-gradient-to-r from-violet-50 to-purple-50 border-b">
                            <SectionHeader icon={<Globe className="w-5 h-5" />} title="Idioma e Aparência" />
                        </CardHeader>
                        <CardContent className="p-6 space-y-4">
                            <p className="text-sm text-gray-500">As preferências serão guardadas no backend quando este endpoint estiver disponível.</p>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* ── Tab: Atividade ─────────────────────────── */}
                <TabsContent value="atividade" className="mt-4 space-y-4">
                    <Card className="border-0 shadow-lg">
                        <CardHeader className="bg-gradient-to-r from-violet-50 to-purple-50 border-b">
                            <SectionHeader icon={<Clock className="w-5 h-5" />} title="Atividade Recente" description="Últimas ações registadas na sua conta." />
                        </CardHeader>
                        <CardContent className="p-6">
                            <p className="text-sm text-gray-500">O histórico de atividade será carregado quando o endpoint de logs estiver disponível.</p>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>

            {/* ── Modais ──────────────────────────────────── */}
            <PasswordDialog open={passwordDialogOpen} onClose={() => setPasswordDialogOpen(false)} onSubmit={handleChangePassword} />

            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-rose-700">
                            <AlertTriangle className="w-5 h-5" /> Eliminar conta
                        </DialogTitle>
                        <DialogDescription>Esta ação é permanente e não pode ser desfeita.</DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2">
                        <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>Cancelar</Button>
                        <Button onClick={() => deleteAccount.mutate()} disabled={deleteAccount.isPending} className="bg-rose-600 hover:bg-rose-700 text-white">
                            {deleteAccount.isPending ? <LoaderCircle className="w-4 h-4 mr-2 animate-spin" /> : <Trash2 className="w-4 h-4 mr-2" />}
                            Eliminar definitivamente
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}