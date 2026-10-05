import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { userRoutes } from "@/modules/services/api/user";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  LoaderCircle,
  PencilIcon,
  Trash2Icon,
  Search,
  UserPlus,
  Phone,
  Calendar,
  Shield,
  UserCog,
  CheckCircle2,
  XCircle,
  UserMinus,
  Grid,
  List,
  Cake,
  AtSign,
  AlertTriangle,
  Mail,
  Clock,
  RefreshCw,
} from "lucide-react";
import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { fetchAccountTypes } from "../auth/register/combox-account";
import { toast } from "sonner";
import { useAuthStore } from "@/modules/services/store/auth-store";
import { getAgeText } from "@/lib/getYearUser";

type UserRole = "ADMINISTRADOR" | "OPERADOR" | "GERENTE";
type UserStatus = "ACTIVO" | "INATIVO" | "PENDENTE";

interface IUser {
  id: string;
  id_user?: string;
  name: string;
  email: string;
  born: string;
  telefone?: string;
  phone_number?: string;
  role: UserRole;
  status?: UserStatus;
  user_status?: UserStatus;
  must_change_password?: boolean;
}

export const Usuarios = () => {
  const { user: currentUser } = useAuthStore();

  // ---------- estados ----------
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [isEditModalUserOpen, setIsEditModalUserOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<IUser | null>(null);
  const [userToEdit, setUserToEdit] = useState<IUser | null>(null);
  const [viewMode, setViewMode] = useState<"card" | "table">("card");

  const [editedName, setEditedName] = useState("");
  const [editedEmail, setEditedEmail] = useState("");
  const [editedBorn, setEditedBorn] = useState("");
  const [editedRole, setEditedRole] = useState<UserRole>("OPERADOR");
  const [editedTelefone, setEditedTelefone] = useState("");
  const [editedStatus, setEditedStatus] = useState<UserStatus | "">("");

  const [isCreatingUser, setIsCreatingUser] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isResending, setIsResending] = useState<string | null>(null);

  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    telefone: "",
    born: "",
    role: "" as UserRole | "",
  });

  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const search = searchParams.get("search") || "";

  // ---------- permissões ----------
  const isAdmin = currentUser?.role === "ADMINISTRADOR";
  const isGerente = currentUser?.role === "GERENTE";

  // ---------- helper: identificar se é o próprio user ----------
  const currentUserId =
    (currentUser as any)?.id_user ?? (currentUser as any)?.id ?? null;

  const isSelf = (userId?: string | null) =>
    !!userId && !!currentUserId && userId === currentUserId;

  const getUserId = (user: IUser | any): string =>
    user?.id ?? user?.id_user ?? "";

  // ---------- queries ----------
  const { data: users, isLoading } = useQuery({
    queryKey: ["users"],
    queryFn: async () => {
      const response = await userRoutes.getAllUser();
      return response ?? [];
    },
  });

  const { data: fetchedAccountTypes } = useQuery({
    queryKey: ["account-types"],
    queryFn: fetchAccountTypes,
    staleTime: 30000,
  });

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchParams(value ? { search: value } : {});
  };

  const handleAddUser = () => setIsAddUserOpen(true);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoaderCircle className="h-8 w-8 animate-spin text-violet-600" />
      </div>
    );
  }

  const filteredUsers =
    users?.filter((user: any) =>
      `${user.name} ${user.email} ${user.phone_number}`
        .toLowerCase()
        .includes(search.toLowerCase()),
    ) ?? [];

  // ---------- editar ----------
  const handleEditUser = (user: IUser) => {
    if (!isAdmin) {
      toast.error("Apenas os administradores podem editar usuários!");
      return;
    }
    setUserToEdit(user);
    setEditedName(user.name ?? "");
    setEditedEmail(user.email ?? "");
    setEditedBorn(user.born ? user.born.split("T")[0] : "");
    setEditedRole(user.role ?? "OPERADOR");
    setEditedTelefone(user.telefone || user.phone_number || "");
    setEditedStatus(user.status || user.user_status || "");
    setIsEditModalUserOpen(true);
  };

  // ---------- eliminar: abrir modal ----------
  const handleDeleteClick = (user: IUser) => {
    if (!isAdmin) {
      toast.error("Apenas administradores podem eliminar usuários!");
      return;
    }

    const userId = getUserId(user);

    if (isSelf(userId)) {
      toast.error("Você não pode eliminar a sua própria conta!");
      return;
    }

    setUserToDelete(user);
    setIsDeleteModalOpen(true);
  };

  // ---------- eliminar: confirmar ----------
  const handleConfirmDelete = async () => {
    if (!userToDelete) return;

    const userId = getUserId(userToDelete);

    if (isSelf(userId)) {
      toast.error("Não pode eliminar a sua própria conta!");
      setIsDeleteModalOpen(false);
      setUserToDelete(null);
      return;
    }

    if (!userId) {
      toast.error("ID do usuário inválido.");
      setIsDeleteModalOpen(false);
      setUserToDelete(null);
      return;
    }

    setIsDeleting(true);
    try {
      await userRoutes.deleteUser(userId);
      toast.success(`Usuário ${userToDelete.name} eliminado com sucesso!`);
      queryClient.invalidateQueries({ queryKey: ["users"] });
    } catch (error) {
      console.error("❌ Erro ao eliminar usuário:", error);
      toast.error("Erro ao apagar usuário.");
    } finally {
      setIsDeleting(false);
      setIsDeleteModalOpen(false);
      setUserToDelete(null);
    }
  };

  // ---------- salvar edição ----------
  const handleSaveEdit = async () => {
    if (!userToEdit) return;
    if (!isAdmin) {
      toast.error("Apenas administradores podem editar usuários!");
      return;
    }

    const userId = getUserId(userToEdit);
    if (!userId) {
      toast.error("ID do usuário inválido.");
      return;
    }

    // 🔒 Se está a editar-se a si próprio, não pode remover o próprio papel de admin
    if (isSelf(userId) && editedRole !== "ADMINISTRADOR") {
      toast.error(
        "Não pode alterar o seu próprio perfil de administrador!",
      );
      return;
    }

    try {
      const validRoles: UserRole[] = ["ADMINISTRADOR", "OPERADOR", "GERENTE"];
      const roleToSend: UserRole = validRoles.includes(editedRole)
        ? editedRole
        : "OPERADOR";

      const validStatus: UserStatus[] = ["ACTIVO", "INATIVO", "PENDENTE"];
      const statusToSend: UserStatus | undefined = validStatus.includes(
        editedStatus as UserStatus,
      )
        ? (editedStatus as UserStatus)
        : undefined;

      await userRoutes.editUser(userId, {
        name: editedName,
        email: editedEmail,
        born: editedBorn ? new Date(editedBorn).toISOString() : "",
        role: roleToSend,
        phone_number: editedTelefone || "",
        ...(statusToSend ? { user_status: statusToSend } : {}),
      });

      toast.success("Usuário atualizado com sucesso!");
      setIsEditModalUserOpen(false);
      setUserToEdit(null);
      queryClient.invalidateQueries({ queryKey: ["users"] });
    } catch (error) {
      console.error("❌ Erro ao editar usuário:", error);
      toast.error("Erro ao editar usuário!");
    }
  };

  // ---------- criar ----------
  const handleSaveNewUser = async () => {
    if (!isAdmin) {
      toast.error("Apenas administradores podem criar novos usuários!");
      return;
    }

    if (!newUser.name || !newUser.email) {
      toast.error("Preencha todos os campos obrigatórios!");
      return;
    }

    if (!newUser.born) {
      toast.error("Data de nascimento é obrigatória!");
      return;
    }

    try {
      setIsCreatingUser(true);

      const response = await userRoutes.createUser({
        name: newUser.name,
        email: newUser.email,
        phone_number: newUser.telefone || undefined,
        born: new Date(newUser.born),
        role: (newUser.role || "OPERADOR") as UserRole,
      });

      if (response?.emailSent) {
        toast.success(
          `Usuário criado! Email com senha enviado para ${newUser.email}`,
          { duration: 5000 },
        );
      } else {
        toast.warning(
          `Usuário criado, mas falha ao enviar email. Verifique o endereço informado.`,
          { duration: 6000 },
        );
      }

      setIsAddUserOpen(false);
      setNewUser({
        name: "",
        email: "",
        telefone: "",
        born: "",
        role: "",
      });
      queryClient.invalidateQueries({ queryKey: ["users"] });
    } catch (error) {
      console.error("❌ Erro ao criar usuário:", error);
      toast.error("Erro ao adicionar usuário! " + (error as Error).message);
    } finally {
      setIsCreatingUser(false);
    }
  };

  // ---------- reenviar convite ----------
  const handleResendInvite = async (user: IUser) => {
    if (!isAdmin) {
      toast.error("Apenas administradores podem reenviar convites!");
      return;
    }

    const userId = getUserId(user);
    if (!userId) {
      toast.error("ID do usuário inválido.");
      return;
    }

    setIsResending(userId);
    try {
      await userRoutes.resendInvite(userId);
      toast.success(`Convite reenviado para ${user.email}`);
    } catch (error) {
      toast.error("Erro ao reenviar convite.");
    } finally {
      setIsResending(null);
    }
  };

  // ---------- helpers visuais ----------
  const getStatusBadge = (status: string) => {
    if (status === "ACTIVO") {
      return (
        <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-0">
          <CheckCircle2 className="w-3 h-3 mr-1" />
          Ativo
        </Badge>
      );
    }
    if (status === "PENDENTE") {
      return (
        <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100 border-0">
          <Clock className="w-3 h-3 mr-1" />
          Pendente
        </Badge>
      );
    }
    return (
      <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-100 border-0">
        <XCircle className="w-3 h-3 mr-1" />
        Inativo
      </Badge>
    );
  };

  const getRoleBadge = (role: string) => {
    if (role === "ADMINISTRADOR") {
      return (
        <Badge className="bg-violet-100 text-violet-700 hover:bg-violet-100 border-0">
          <Shield className="w-3 h-3 mr-1" />
          Admin
        </Badge>
      );
    }
    if (role === "GERENTE") {
      return (
        <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100 border-0">
          <UserMinus className="w-3 h-3 mr-1" />
          Gerente
        </Badge>
      );
    }
    return (
      <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100 border-0">
        <UserCog className="w-3 h-3 mr-1" />
        Operador
      </Badge>
    );
  };

  const getInitials = (name: string) => {
    if (!name) return "??";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getRoleColor = (role: string) => {
    if (role === "ADMINISTRADOR") return "from-violet-600 to-purple-600";
    if (role === "GERENTE") return "from-amber-500 to-orange-500";
    return "from-blue-500 to-cyan-500";
  };

  const getRoleBgColor = (role: string) => {
    if (role === "ADMINISTRADOR") return "bg-violet-600";
    if (role === "GERENTE") return "bg-amber-500";
    return "bg-blue-500";
  };

  return (
    <div className="space-y-6 p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      {/* ---------- header ---------- */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
            Usuários
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Gerencie os utilizadores do sistema
          </p>
        </div>
        <div className="flex flex-col gap-3">
          <div className="flex items-center bg-white rounded-lg border border-gray-200 p-1 shadow-sm">
            <Button
              variant={viewMode === "card" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("card")}
              className={`h-8 px-3 ${
                viewMode === "card"
                  ? "bg-violet-600 text-white hover:bg-violet-700"
                  : "hover:bg-gray-100 text-gray-600"
              }`}
            >
              <Grid className="w-4 h-4 mr-1" />
              Grelha
            </Button>
            <Button
              variant={viewMode === "table" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("table")}
              className={`h-8 px-3 ${
                viewMode === "table"
                  ? "bg-violet-600 text-white hover:bg-violet-700"
                  : "hover:bg-gray-100 text-gray-600"
              }`}
            >
              <List className="w-4 h-4 mr-1" />
              Tabela
            </Button>
          </div>

          {isAdmin && (
            <Button
              onClick={handleAddUser}
              className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white shadow-lg shadow-violet-200"
            >
              <UserPlus className="w-4 h-4 mr-2" />
              Novo Usuário
            </Button>
          )}
          {isGerente && (
            <Badge className="bg-amber-100 text-amber-700 border-0 px-3 py-1">
              <Shield className="w-3 h-3 mr-1" />
              Visualização
            </Badge>
          )}
        </div>
      </div>

      {/* ---------- cards de estatística ---------- */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-0 shadow-sm bg-gradient-to-br from-white to-violet-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Total de Usuários</p>
                <p className="text-2xl font-bold text-violet-700">
                  {users?.length || 0}
                </p>
              </div>
              <div className="p-2 bg-violet-100 rounded-lg">
                <UserCog className="w-5 h-5 text-violet-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-gradient-to-br from-white to-green-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Usuários Ativos</p>
                <p className="text-2xl font-bold text-green-700">
                  {users?.filter((u: any) => u.user_status === "ACTIVO")
                    .length || 0}
                </p>
              </div>
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-gradient-to-br from-white to-blue-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Administradores</p>
                <p className="text-2xl font-bold text-blue-700">
                  {users?.filter((u: any) => u.role === "ADMINISTRADOR")
                    .length || 0}
                </p>
              </div>
              <div className="p-2 bg-blue-100 rounded-lg">
                <Shield className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ---------- pesquisa ---------- */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input
          placeholder="Pesquisar por nome, email ou telefone..."
          value={search}
          onChange={handleSearchChange}
          className="pl-10 border-0 shadow-sm bg-white focus-visible:ring-violet-500"
        />
      </div>

      {/* ---------- modo cartão ---------- */}
      {viewMode === "card" && (
        <>
          {filteredUsers.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-gray-500">
              <UserCog className="w-16 h-16 mb-4 opacity-20" />
              <p className="text-lg font-medium">Nenhum usuário encontrado</p>
              <p className="text-sm">Tente ajustar os termos de pesquisa</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {filteredUsers.map((user: any, index: number) => {
                const userId = getUserId(user);
                const status = user.user_status || user.status;
                const isActive = status === "ACTIVO";
                const isPending = status === "PENDENTE";
                const userInitials = getInitials(user.name);
                const self = isSelf(userId);

                return (
                  <Card
                    key={userId || index}
                    className="group relative overflow-hidden border-0 shadow-md hover:shadow-xl transition-all duration-300 bg-white rounded-2xl"
                  >
                    <div
                      className={`h-28 bg-gradient-to-br ${getRoleColor(
                        user.role,
                      )} relative overflow-hidden`}
                    >
                      <div className="absolute -top-8 -right-8 w-24 h-24 bg-white/10 rounded-full" />
                      <div className="absolute -bottom-6 -left-6 w-20 h-20 bg-white/10 rounded-full" />
                      <div className="absolute top-4 right-4 w-8 h-8 bg-white/10 rounded-full" />

                      <div className="absolute top-3 left-4">
                        <div
                          className={`w-2.5 h-2.5 rounded-full ring-2 ring-white/50 ${
                            isActive
                              ? "bg-green-400"
                              : isPending
                                ? "bg-amber-400"
                                : "bg-gray-400"
                          }`}
                        />
                      </div>
                    </div>

                    <div className="absolute top-16 left-1/2 transform -translate-x-1/2">
                      <div
                        className={`w-16 h-16 rounded-2xl border-4 border-white shadow-lg flex items-center justify-center text-xl font-bold text-white ${getRoleBgColor(
                          user.role,
                        )}`}
                      >
                        {userInitials}
                      </div>
                    </div>

                    <div className="pt-12 pb-4 px-4">
                      <div className="text-center mb-3">
                        <h3 className="font-semibold text-gray-900 text-sm truncate">
                          {user.name}
                          {self && (
                            <span className="ml-1 text-[10px] text-violet-600 font-normal">
                              (Você)
                            </span>
                          )}
                        </h3>
                        <p className="text-xs text-gray-500 truncate flex items-center justify-center gap-1 mt-0.5">
                          <AtSign className="w-3 h-3" />
                          {user.email}
                        </p>
                      </div>

                      <div className="flex items-center justify-center gap-2 mb-3">
                        {getRoleBadge(user.role)}
                        {getStatusBadge(status)}
                      </div>

                      <div className="space-y-1.5 text-xs">
                        <div className="flex items-center gap-2 text-gray-600">
                          <Phone className="w-3 h-3 text-gray-400" />
                          <span className="truncate">
                            {user.phone_number || "Sem telefone"}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-600">
                          <Cake className="w-3 h-3 text-gray-400" />
                          <span>
                            {user.born
                              ? new Date(user.born).toLocaleDateString("pt-PT")
                              : "N/A"}{" "}
                            {user.born && (
                              <span className="text-gray-400">
                                ({getAgeText(user.born)})
                              </span>
                            )}
                          </span>
                        </div>
                      </div>

                      {isAdmin && (
                        <div className="flex items-center justify-center gap-1 mt-3 pt-3 border-t border-gray-100 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                          {isPending && (
                            <Button
                              onClick={() =>
                                handleResendInvite({
                                  id: userId,
                                  name: user.name,
                                  email: user.email,
                                  born: user.born,
                                  telefone: user.phone_number,
                                  role: user.role,
                                  status: status,
                                })
                              }
                              disabled={isResending === userId}
                              className="h-7 w-7 bg-transparent hover:bg-violet-100 shadow-none p-0"
                              title="Reenviar convite"
                            >
                              <RefreshCw
                                className={`w-3.5 h-3.5 text-violet-600 ${
                                  isResending === userId ? "animate-spin" : ""
                                }`}
                              />
                            </Button>
                          )}
                          <Button
                            onClick={() =>
                              handleEditUser({
                                id: userId,
                                name: user.name,
                                email: user.email,
                                born: user.born,
                                telefone: user.phone_number,
                                role: user.role,
                                status: status,
                              })
                            }
                            className="h-7 w-7 bg-transparent hover:bg-yellow-100 shadow-none p-0"
                            title="Editar"
                          >
                            <PencilIcon className="w-3.5 h-3.5 text-yellow-600" />
                          </Button>
                          {!self && (
                            <Button
                              onClick={() =>
                                handleDeleteClick({
                                  id: userId,
                                  name: user.name,
                                  email: user.email,
                                  born: user.born,
                                  telefone: user.phone_number,
                                  role: user.role,
                                  status: status,
                                })
                              }
                              className="h-7 w-7 bg-transparent hover:bg-red-100 shadow-none p-0"
                              title="Eliminar"
                            >
                              <Trash2Icon className="w-3.5 h-3.5 text-red-600" />
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* ---------- modo tabela ---------- */}
      {viewMode === "table" && (
        <Card className="border-0 shadow-lg overflow-hidden">
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-gray-50">
                <TableRow>
                  <TableHead className="text-xs font-semibold text-gray-600">
                    Usuário
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600">
                    Contato
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600">
                    Função
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600">
                    Status
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600">
                    Nascimento
                  </TableHead>
                  {isAdmin && (
                    <TableHead className="text-xs font-semibold text-gray-600 text-right">
                      Ações
                    </TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={isAdmin ? 6 : 5}
                      className="text-center py-12"
                    >
                      <div className="flex flex-col items-center text-gray-500">
                        <UserCog className="w-12 h-12 mb-3 opacity-20" />
                        <p className="text-sm">Nenhum usuário encontrado</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredUsers.map((user: any) => {
                    const userId = getUserId(user);
                    const status = user.user_status || user.status;
                    const isPending = status === "PENDENTE";
                    const self = isSelf(userId);

                    return (
                      <TableRow
                        key={userId}
                        className="hover:bg-gray-50 transition-colors group"
                      >
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-8 h-8 rounded-full ${getRoleBgColor(
                                user.role,
                              )} flex items-center justify-center text-white text-xs font-medium`}
                            >
                              {getInitials(user.name)}
                            </div>
                            <div>
                              <p className="font-medium text-sm">
                                {user.name}
                                {self && (
                                  <span className="ml-1 text-[10px] text-violet-600 font-normal">
                                    (Você)
                                  </span>
                                )}
                              </p>
                              <p className="text-xs text-gray-500">
                                {user.email}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1 text-xs text-gray-600">
                            <Phone className="w-3 h-3" />
                            {user.phone_number || "-"}
                          </div>
                        </TableCell>
                        <TableCell>{getRoleBadge(user.role)}</TableCell>
                        <TableCell>{getStatusBadge(status)}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1 text-sm text-gray-600">
                            <Calendar className="w-3 h-3" />
                            {user.born
                              ? new Date(user.born).toLocaleDateString("pt-PT")
                              : "-"}
                          </div>
                        </TableCell>
                        {isAdmin && (
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
                              {isPending && (
                                <Button
                                  onClick={() =>
                                    handleResendInvite({
                                      id: userId,
                                      name: user.name,
                                      email: user.email,
                                      born: user.born,
                                      telefone: user.phone_number,
                                      role: user.role,
                                      status: status,
                                    })
                                  }
                                  disabled={isResending === userId}
                                  className="h-8 w-8 bg-transparent hover:bg-violet-100 shadow-none p-0"
                                  title="Reenviar convite"
                                >
                                  <RefreshCw
                                    className={`w-4 h-4 text-violet-600 ${
                                      isResending === userId
                                        ? "animate-spin"
                                        : ""
                                    }`}
                                  />
                                </Button>
                              )}
                              <Button
                                onClick={() =>
                                  handleEditUser({
                                    id: userId,
                                    name: user.name,
                                    email: user.email,
                                    born: user.born,
                                    telefone: user.phone_number,
                                    role: user.role,
                                    status: status,
                                  })
                                }
                                className="h-8 w-8 bg-transparent hover:bg-yellow-100 shadow-none p-0"
                                title="Editar"
                              >
                                <PencilIcon className="w-4 h-4 text-yellow-600" />
                              </Button>
                              {!self && (
                                <Button
                                  onClick={() =>
                                    handleDeleteClick({
                                      id: userId,
                                      name: user.name,
                                      email: user.email,
                                      born: user.born,
                                      telefone: user.phone_number,
                                      role: user.role,
                                      status: status,
                                    })
                                  }
                                  className="h-8 w-8 bg-transparent hover:bg-red-100 shadow-none p-0"
                                  title="Eliminar"
                                >
                                  <Trash2Icon className="w-4 h-4 text-red-600" />
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        )}
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* ---------- modal eliminar ---------- */}
      <AlertDialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <div className="flex items-center justify-center mb-4">
              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
            </div>
            <AlertDialogTitle className="text-xl text-center">
              Eliminar Usuário
            </AlertDialogTitle>
            <AlertDialogDescription className="text-center">
              Tem certeza que deseja eliminar o usuário{" "}
              <strong className="text-red-600">{userToDelete?.name}</strong>?
              <br />
              <span className="text-xs text-gray-500 mt-2 block">
                Esta ação não pode ser desfeita e todos os dados associados
                serão removidos permanentemente.
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex flex-col sm:flex-row gap-2 mt-4">
            <AlertDialogCancel className="flex-1" disabled={isDeleting}>
              Cancelar
            </AlertDialogCancel>
            <Button
              onClick={handleConfirmDelete}
              disabled={isDeleting}
              className="flex-1 bg-red-600 hover:bg-red-700 text-white"
            >
              {isDeleting ? (
                <>
                  <LoaderCircle className="w-4 h-4 mr-2 animate-spin" />
                  A eliminar...
                </>
              ) : (
                <>
                  <Trash2Icon className="w-4 h-4 mr-2" />
                  Sim, eliminar
                </>
              )}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* ---------- modal editar ---------- */}
      <AlertDialog
        open={isEditModalUserOpen}
        onOpenChange={setIsEditModalUserOpen}
      >
        <AlertDialogContent className="max-w-lg">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl flex items-center gap-2">
              <PencilIcon className="w-5 h-5 text-yellow-600" />
              Editar Usuário
            </AlertDialogTitle>
            <AlertDialogDescription>
              Edite as informações do usuário e clique em "Salvar Alterações"
              para atualizar os dados.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="grid grid-cols-2 gap-4 py-4">
            <div className="space-y-2">
              <Label className="text-xs font-medium">Nome</Label>
              <Input
                value={editedName}
                onChange={(e) => setEditedName(e.target.value)}
                className="focus-visible:ring-violet-500"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium">Email</Label>
              <Input
                type="email"
                value={editedEmail}
                onChange={(e) => setEditedEmail(e.target.value)}
                className="focus-visible:ring-violet-500"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium">Telefone</Label>
              <Input
                value={editedTelefone}
                onChange={(e) => setEditedTelefone(e.target.value)}
                className="focus-visible:ring-violet-500"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium">Nascimento</Label>
              <Input
                type="date"
                value={editedBorn}
                onChange={(e) => setEditedBorn(e.target.value)}
                className="focus-visible:ring-violet-500"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium">Função</Label>
              <Select
                value={editedRole}
                onValueChange={(v) => setEditedRole(v as UserRole)}
                disabled={
                  !!userToEdit && isSelf(getUserId(userToEdit))
                }
              >
                <SelectTrigger className="focus:ring-violet-500">
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  {fetchedAccountTypes?.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {!!userToEdit && isSelf(getUserId(userToEdit)) && (
                <p className="text-xs text-amber-600">
                  Não pode alterar a sua própria função.
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium">Status</Label>
              <Select
                value={editedStatus}
                onValueChange={(v) => setEditedStatus(v as UserStatus)}
              >
                <SelectTrigger className="focus:ring-violet-500">
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACTIVO">Ativado</SelectItem>
                  <SelectItem value="INATIVO">Desativado</SelectItem>
                  <SelectItem value="PENDENTE">Pendente</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel className="hover:bg-gray-100">
              Cancelar
            </AlertDialogCancel>
            <Button
              onClick={handleSaveEdit}
              className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700"
            >
              Salvar Alterações
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* ---------- modal adicionar ---------- */}
      <AlertDialog open={isAddUserOpen} onOpenChange={setIsAddUserOpen}>
        <AlertDialogContent className="max-w-lg">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-violet-600" />
              Adicionar Usuário
            </AlertDialogTitle>
            <AlertDialogDescription>
              Preencha os dados abaixo. Uma senha temporária será enviada para o
              email informado.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="grid grid-cols-2 gap-4 py-4">
            <div className="space-y-2">
              <Label className="text-xs font-medium">Nome *</Label>
              <Input
                value={newUser.name}
                onChange={(e) =>
                  setNewUser({ ...newUser, name: e.target.value })
                }
                className="focus-visible:ring-violet-500"
                placeholder="Adolfo Monteiro"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium">Email *</Label>
              <Input
                type="email"
                value={newUser.email}
                onChange={(e) =>
                  setNewUser({ ...newUser, email: e.target.value })
                }
                className="focus-visible:ring-violet-500"
                placeholder="adolfo@email.com"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium">Telefone</Label>
              <Input
                value={newUser.telefone}
                onChange={(e) =>
                  setNewUser({ ...newUser, telefone: e.target.value })
                }
                className="focus-visible:ring-violet-500"
                placeholder="912345678"
              />
              <p className="text-xs text-gray-500">Opcional</p>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium">Nascimento *</Label>
              <Input
                type="date"
                value={newUser.born}
                onChange={(e) =>
                  setNewUser({ ...newUser, born: e.target.value })
                }
                className="focus-visible:ring-violet-500"
              />
            </div>
            <div className="space-y-2 col-span-2">
              <Label className="text-xs font-medium">Função *</Label>
              <Select
                value={newUser.role}
                onValueChange={(v) =>
                  setNewUser({ ...newUser, role: v as UserRole })
                }
              >
                <SelectTrigger className="focus:ring-violet-500">
                  <SelectValue placeholder="Selecione a função" />
                </SelectTrigger>
                <SelectContent>
                  {(Array.isArray(fetchedAccountTypes)
                    ? fetchedAccountTypes
                    : []
                  ).map((t: any) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="mt-4 p-3 bg-violet-50 rounded-lg border border-violet-100">
            <div className="flex items-start gap-2 text-sm text-violet-700">
              <Mail className="w-4 h-4 mt-0.5 shrink-0" />
              <span>
                Uma senha temporária será gerada e enviada para{" "}
                <strong>{newUser.email || "o email informado"}</strong>. O
                utilizador deverá alterá-la no primeiro acesso.
              </span>
            </div>
          </div>
          <AlertDialogFooter className="gap-2 mt-4">
            <AlertDialogCancel className="hover:bg-gray-100">
              Cancelar
            </AlertDialogCancel>
            <Button
              onClick={handleSaveNewUser}
              disabled={isCreatingUser}
              className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700"
            >
              {isCreatingUser ? (
                <>
                  <LoaderCircle className="w-4 h-4 mr-2 animate-spin" />
                  Enviando...
                </>
              ) : (
                "Criar Usuário"
              )}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};