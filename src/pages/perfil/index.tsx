import { useEffect, useState } from "react";
import {
    User, Mail, Phone, Building2, MapPin, Lock, Eye, EyeOff, Save,
    ShieldCheck, Trash2, AlertTriangle, Camera, KeyRound, LoaderCircle,
    Pencil, X, FileText, BadgeCheck,
} from "lucide-react";
import { toast } from "sonner";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

import { useAuthStore } from "@/modules/services/store/auth-store";
import { userRoutes } from "@/modules/services/api/user";
import { api } from "@/modules/services/api/axios";

const MAX_AVATAR_SIZE = 5 * 1024 * 1024;

const initials = (name: string) =>
    name.split(" ").filter(Boolean).slice(0, 2).map((n) => n[0]?.toUpperCase()).join("");

const isValidEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const isValidPhone = (v: string) => /^\+?[\d\s-]{7,}$/.test(v);

const roleLabel: Record<string, string> = {
    ADMINISTRADOR: "Administrador",
    GERENTE: "Gerente",
    OPERADOR: "Operador",
};

const statusLabel: Record<string, { label: string; className: string }> = {
    ACTIVO: { label: "Activo", className: "bg-emerald-100 text-emerald-700" },
    PENDENTE: { label: "Pendente", className: "bg-amber-100 text-amber-700" },
    INATIVO: { label: "Inactivo", className: "bg-rose-100 text-rose-700" },
};

function Field({ label, icon, children }: { label: string; icon?: React.ReactNode; children: React.ReactNode }) {
    return (
        <div className="space-y-1.5">
            <Label className="text-xs font-medium text-gray-600 flex items-center gap-1.5">
                {icon}
                {label}
            </Label>
            {children}
        </div>
    );
}

function PasswordDialog({
    open, onClose, onSubmit,
}: {
    open: boolean;
    onClose: () => void;
    onSubmit: (p: { current: string; next: string; confirm: string }) => Promise<boolean>;
}) {
    const [current, setCurrent] = useState("");
    const [next, setNext] = useState("");
    const [confirm, setConfirm] = useState("");
    const [show, setShow] = useState(false);
    const [busy, setBusy] = useState(false);

    const reset = () => {
        setCurrent(""); setNext(""); setConfirm(""); setShow(false); setBusy(false);
    };

    const handleClose = () => { if (!busy) { reset(); onClose(); } };

    const handleSubmit = async () => {
        setBusy(true);
        const ok = await onSubmit({ current, next, confirm });
        setBusy(false);
        if (ok) { reset(); onClose(); }
    };

    return (
        <Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <KeyRound className="w-5 h-5 text-slate-700" />
                        Alterar palavra-passe
                    </DialogTitle>
                    <DialogDescription>
                        Mínimo 8 caracteres, uma maiúscula e um número.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-3 py-2">
                    <Field label="Palavra-passe actual">
                        <div className="relative">
                            <Input type={show ? "text" : "password"} value={current}
                                onChange={(e) => setCurrent(e.target.value)} placeholder="••••••••" />
                            <button type="button" onClick={() => setShow((v) => !v)}
                                className="absolute right-2 top-2.5 text-gray-400 hover:text-gray-600">
                                {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                        </div>
                    </Field>

                    <Field label="Nova palavra-passe">
                        <Input type="password" value={next} onChange={(e) => setNext(e.target.value)}
                            placeholder="Mínimo 8 caracteres" />
                    </Field>

                    <Field label="Confirmar nova palavra-passe">
                        <Input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)}
                            placeholder="Repita a nova palavra-passe" />
                    </Field>
                </div>

                <DialogFooter className="gap-2">
                    <Button variant="outline" onClick={handleClose} disabled={busy}>Cancelar</Button>
                    <Button onClick={handleSubmit} disabled={busy} className="bg-slate-900 hover:bg-slate-800 text-white">
                        {busy ? <LoaderCircle className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                        Guardar
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export default function Perfil() {
    const queryClient = useQueryClient();
    const { user, setAvatar } = useAuthStore();
    const userId = user?.id_user ?? "";

    const [isEditing, setIsEditing] = useState(false);
    const [draft, setDraft] = useState({
        name: user?.name ?? "",
        email: user?.email ?? "",
        telefone: "",
        nif: "",
        cargo: "",
        endereco: "",
    });

    const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [activeTab, setActiveTab] = useState<"dados" | "seguranca">("dados");

    const { data: userData, isLoading } = useQuery({
        queryKey: ["user-info", userId],
        queryFn: async () => {
            const { data } = await api.get("/auth/user-info");
            return data.user;
        },
        enabled: !!userId,
    });

    useEffect(() => {
        if (userData) {
            setDraft({
                name: userData.name ?? "",
                email: userData.email ?? "",
                telefone: userData.telefone ?? "",
                nif: userData.nif ?? "",
                cargo: userData.cargo ?? "",
                endereco: userData.endereco ?? "",
            });
        }
    }, [userData]);

    const updateProfile = useMutation({
        mutationFn: async (payload: typeof draft) => userRoutes.editUser(userId, payload),
        onSuccess: async () => {
            toast.success("Perfil actualizado");
            await queryClient.invalidateQueries({ queryKey: ["user", userId] });
            setIsEditing(false);
        },
        onError: (error: any) => {
            toast.error(error?.response?.data?.error || "Erro ao guardar perfil");
        },
    });

    const changePassword = useMutation({
        mutationFn: async (payload: { current: string; next: string }) =>
            userRoutes.editUser(userId, payload),
    });

    const deleteAccount = useMutation({
        mutationFn: async () => userRoutes.deleteUser(userId),
        onSuccess: () => {
            toast.success("Conta eliminada");
            window.location.href = "/login";
        },
        onError: (error: any) => toast.error(error?.response?.data?.error || "Erro ao eliminar conta"),
    });

    const handleSaveProfile = () => {
        if (draft.name.trim().length < 3) return toast.error("Nome demasiado curto");
        if (!isValidEmail(draft.email)) return toast.error("Email inválido");
        if (draft.telefone && !isValidPhone(draft.telefone)) return toast.error("Telefone inválido");
        updateProfile.mutate(draft);
    };

    const handleChangePassword = async (p: { current: string; next: string; confirm: string }) => {
        if (!p.current) return toast.error("Informe a palavra-passe actual"), false;
        if (p.next.length < 8) return toast.error("Mínimo 8 caracteres"), false;
        if (!/[A-Z]/.test(p.next) || !/[0-9]/.test(p.next))
            return toast.error("Deve conter maiúscula e número"), false;
        if (p.next !== p.confirm) return toast.error("As palavras-passe não coincidem"), false;
        try {
            await changePassword.mutateAsync({ current: p.current, next: p.next });
            toast.success("Palavra-passe alterada");
            return true;
        } catch (error: any) {
            toast.error(error?.response?.data?.error || "Erro ao alterar palavra-passe");
            return false;
        }
    };

    const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (file.size > MAX_AVATAR_SIZE) return toast.error("Máximo 5 MB");
        const reader = new FileReader();
        reader.onload = async () => {
            try {
                await setAvatar(reader.result as string);
                toast.success("Avatar actualizado");
            } catch (error: any) {
                toast.error(error?.response?.data?.error || "Erro ao actualizar avatar");
            }
        };
        reader.readAsDataURL(file);
    };

    const status = userData?.user_status ?? "ACTIVO";
    const statusCfg = statusLabel[status] ?? statusLabel.ACTIVO;

    return (
        <div className="min-h-screen bg-slate-50 p-4 md:p-8">
            <div className="max-w-5xl mx-auto space-y-6">

                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold text-slate-900">Meu Perfil</h1>
                        <p className="text-sm text-slate-500">Dados pessoais e segurança da conta</p>
                    </div>
                    {!isEditing ? (
                        <Button onClick={() => setIsEditing(true)} className="bg-slate-900 hover:bg-slate-800 text-white">
                            <Pencil className="w-4 h-4 mr-2" /> Editar
                        </Button>
                    ) : (
                        <div className="flex gap-2">
                            <Button variant="outline" onClick={() => setIsEditing(false)} disabled={updateProfile.isPending}>
                                <X className="w-4 h-4 mr-2" /> Cancelar
                            </Button>
                            <Button onClick={handleSaveProfile} disabled={updateProfile.isPending}
                                className="bg-slate-900 hover:bg-slate-800 text-white">
                                {updateProfile.isPending
                                    ? <LoaderCircle className="w-4 h-4 mr-2 animate-spin" />
                                    : <Save className="w-4 h-4 mr-2" />}
                                Guardar
                            </Button>
                        </div>
                    )}
                </div>

                {/* Identity card */}
                <Card className="border-slate-200 shadow-sm">
                    <CardContent className="p-6 flex items-center gap-5">
                        <div className="relative">
                            <Avatar className="h-20 w-20 ring-2 ring-slate-100">
                                {isLoading ? null : userData?.avatar ? (
                                    <AvatarImage src={userData.avatar} alt={draft.name} />
                                ) : null}
                                {isLoading ? (
                                    <div className="h-full w-full rounded-full bg-slate-200 animate-pulse" />
                                ) : (
                                    <AvatarFallback className="bg-slate-100 text-slate-600 text-xl font-semibold">
                                        {initials(draft.name) || "U"}
                                    </AvatarFallback>
                                )}
                            </Avatar>
                            {isEditing && (
                                <label className="absolute -bottom-1 -right-1 p-1.5 rounded-full bg-slate-900 text-white cursor-pointer hover:bg-slate-800 transition">
                                    <Camera className="w-3.5 h-3.5" />
                                    <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
                                </label>
                            )}
                        </div>

                        <div className="flex-1 min-w-0">
                            <h2 className="text-lg font-semibold text-slate-900 truncate">{draft.name}</h2>
                            <p className="text-sm text-slate-500 flex items-center gap-1.5 truncate">
                                <Mail className="w-3.5 h-3.5 shrink-0" /> {draft.email}
                            </p>
                            <div className="flex flex-wrap gap-1.5 mt-2">
                                <Badge variant="outline" className="text-xs border-slate-300 text-slate-700">
                                    <BadgeCheck className="w-3 h-3 mr-1" />
                                    {roleLabel[user?.role ?? "OPERADOR"]}
                                </Badge>
                                <Badge className={`text-xs border-0 ${statusCfg.className}`}>
                                    {statusCfg.label}
                                </Badge>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Tabs */}
                <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as typeof activeTab)}>
                    <TabsList className="bg-white border border-slate-200">
                        <TabsTrigger value="dados" className="data-[state=active]:bg-slate-900 data-[state=active]:text-white">
                            <User className="w-4 h-4 mr-2" /> Dados
                        </TabsTrigger>
                        <TabsTrigger value="seguranca" className="data-[state=active]:bg-slate-900 data-[state=active]:text-white">
                            <ShieldCheck className="w-4 h-4 mr-2" /> Segurança
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="dados" className="mt-4">
                        <Card className="border-slate-200 shadow-sm">
                            <CardHeader className="border-b border-slate-100">
                                <CardTitle className="text-base font-semibold text-slate-900">
                                    Informação pessoal
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                                <Field label="Nome completo" icon={<User className="w-3.5 h-3.5" />}>
                                    <Input value={draft.name} disabled={!isEditing}
                                        onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))} />
                                </Field>
                                <Field label="Email" icon={<Mail className="w-3.5 h-3.5" />}>
                                    <Input type="email" value={draft.email} disabled={!isEditing}
                                        onChange={(e) => setDraft((d) => ({ ...d, email: e.target.value }))} />
                                </Field>
                                <Field label="Telefone" icon={<Phone className="w-3.5 h-3.5" />}>
                                    <Input value={draft.telefone} disabled={!isEditing}
                                        onChange={(e) => setDraft((d) => ({ ...d, telefone: e.target.value }))} />
                                </Field>
                                <Field label="NIF" icon={<Building2 className="w-3.5 h-3.5" />}>
                                    <Input value={draft.nif} disabled={!isEditing}
                                        onChange={(e) => setDraft((d) => ({ ...d, nif: e.target.value }))} />
                                </Field>
                                <Field label="Cargo" icon={<FileText className="w-3.5 h-3.5" />}>
                                    <Input value={draft.cargo} disabled={!isEditing}
                                        onChange={(e) => setDraft((d) => ({ ...d, cargo: e.target.value }))} />
                                </Field>
                                <Field label="Endereço" icon={<MapPin className="w-3.5 h-3.5" />}>
                                    <Input value={draft.endereco} disabled={!isEditing}
                                        onChange={(e) => setDraft((d) => ({ ...d, endereco: e.target.value }))} />
                                </Field>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="seguranca" className="mt-4 space-y-4">
                        <Card className="border-slate-200 shadow-sm">
                            <CardHeader className="border-b border-slate-100">
                                <CardTitle className="text-base font-semibold text-slate-900 flex items-center gap-2">
                                    <Lock className="w-4 h-4" /> Palavra-passe
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="p-6">
                                <Button variant="outline" onClick={() => setPasswordDialogOpen(true)}>
                                    <KeyRound className="w-4 h-4 mr-2" /> Alterar palavra-passe
                                </Button>
                            </CardContent>
                        </Card>

                        <Card className="border-rose-200 shadow-sm">
                            <CardHeader className="border-b border-rose-100">
                                <CardTitle className="text-base font-semibold text-rose-700 flex items-center gap-2">
                                    <AlertTriangle className="w-4 h-4" /> Zona de perigo
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="p-6 flex items-center justify-between gap-4">
                                <div>
                                    <p className="text-sm font-medium text-slate-900">Eliminar conta</p>
                                    <p className="text-xs text-slate-500">Esta acção é permanente e irreversível.</p>
                                </div>
                                <Button variant="outline" onClick={() => setDeleteDialogOpen(true)}
                                    className="border-rose-300 text-rose-700 hover:bg-rose-50">
                                    <Trash2 className="w-4 h-4 mr-2" /> Eliminar
                                </Button>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>

                <PasswordDialog open={passwordDialogOpen} onClose={() => setPasswordDialogOpen(false)}
                    onSubmit={handleChangePassword} />

                <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                    <DialogContent className="max-w-md">
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2 text-rose-700">
                                <AlertTriangle className="w-5 h-5" /> Eliminar conta
                            </DialogTitle>
                            <DialogDescription>Esta acção é permanente e não pode ser desfeita.</DialogDescription>
                        </DialogHeader>
                        <DialogFooter className="gap-2">
                            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>Cancelar</Button>
                            <Button onClick={() => deleteAccount.mutate()} disabled={deleteAccount.isPending}
                                className="bg-rose-600 hover:bg-rose-700 text-white">
                                {deleteAccount.isPending && <LoaderCircle className="w-4 h-4 mr-2 animate-spin" />}
                                Eliminar definitivamente
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
        </div>
    );
}