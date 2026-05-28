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
  Eye,
  EyeOff,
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
  Mail,
  Grid,
  List,
} from "lucide-react";
import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { fetchAccountTypes } from "../auth/register/combox-account";
import { toast } from "sonner";
import { useAuthStore } from "@/modules/services/store/auth-store";
import { generateRandomPassword } from "@/modules/services/auth/password";
import { sendWelcomeEmail } from "@/modules/services/email/welcome";
import { getAgeText } from "@/lib/getYearUser";

interface IUser {
  id: string;
  name: string;
  email: string;
  born: string;
  telefone: string;
  phone_number?: string;
  role: "ADMINISTRADOR" | "OPERADOR" | "GERENTE";
  status: "ACTIVO" | "INACTIVO";
  user_status?: "ACTIVO" | "INACTIVO";
  senha?: string;
}

export const Usuarios = () => {
  const { user: currentUser } = useAuthStore();
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [isEditModalUserOpen, setIsEditModalUserOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"card" | "table">("card");
  const [userToEdit, setUserToEdit] = useState<IUser | null>(null);
  const [editedName, setEditedName] = useState("");
  const [editedEmail, setEditedEmail] = useState("");
  const [editedBorn, setEditedBorn] = useState("");
  const [editedRole, setEditedRole] = useState<
    "ADMINISTRADOR" | "OPERADOR" | "GERENTE"
  >("OPERADOR");
  const [editedTelefone, setEditedTelefone] = useState("");
  const [editedStatus, setEditedStatus] = useState<"ACTIVO" | "INACTIVO" | "">(
    "",
  );

  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    telefone: "",
    born: "",
    role: "" as "ADMINISTRADOR" | "OPERADOR" | "GERENTE",
    user_status: "" as "ACTIVO" | "INACTIVO" | "",
  });

  const [searchParams, setSearchParams] = useSearchParams();
  const [visiblePasswords, setVisiblePasswords] = useState<
    Record<string, boolean>
  >({});
  const queryClient = useQueryClient();
  const search = searchParams.get("search") || "";

  const isAdmin = currentUser?.role === "ADMINISTRADOR";
  const isGerente = currentUser?.role === "GERENTE";

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchParams(value ? { search: value } : {});
  };

  const togglePasswordVisibility = (userId: string) => {
    setVisiblePasswords((prev) => ({
      ...prev,
      [userId]: !prev[userId],
    }));
  };

  const handleAddUser = () => setIsAddUserOpen(true);

  const { data: users, isLoading } = useQuery({
    queryKey: ["users"],
    queryFn: async () => {
      const response = await userRoutes.getAllUser();
      return response ?? [];
    },
  });

  console.log("u:", users);

  const { data: fetchedAccountTypes } = useQuery({
    queryKey: ["account-types"],
    queryFn: fetchAccountTypes,
    staleTime: 30000,
  });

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

  const handleEditUser = (user: IUser) => {
    if (!isAdmin) {
      toast.error("Apenas os administradores podem editar usuários!");
      return;
    }

    setUserToEdit(user);
    setEditedName(user.name);
    setEditedEmail(user.email);
    setEditedBorn(user.born.split("T")[0]);
    setEditedRole(user.role);
    setEditedTelefone(user.telefone || user.phone_number || "");
    setEditedStatus(user.status || user.user_status || "");
    setIsEditModalUserOpen(true);
  };

  const handleDelete = async (userId: string) => {
    if (!isAdmin) {
      toast.error("Apenas administradores podem eliminar usuários!");
      return;
    }
    try {
      await userRoutes.deleteUser(userId);
      toast.success("Usuário eliminado com sucesso!");
      queryClient.invalidateQueries({ queryKey: ["users"] });
    } catch (error) {
      toast.error("Erro ao apagar usuário.");
    }
  };

  const handleSaveEdit = async () => {
    if (!userToEdit) return;

    if (!isAdmin) {
      toast.error("Apenas administradores podem editar usuários!");
      return;
    }

    try {
      const validRoles = ["ADMINISTRADOR", "OPERADOR", "GERENTE"];
      const roleToSend = validRoles.includes(editedRole)
        ? editedRole
        : "OPERADOR";

      await userRoutes.editUser(`${userToEdit.id}`, {
        name: editedName,
        email: editedEmail,
        born: editedBorn || "",
        role: roleToSend,
        phone_number: editedTelefone || "",
        user_status: editedStatus as "ACTIVO" | "INACTIVO",
        avatar: "",
      });
      queryClient.setQueryData(["users"], (oldData: any) => {
        if (!oldData) return [];
        return oldData.map((user: IUser) =>
          user.id === userToEdit.id
            ? {
                ...user,
                name: editedName,
                email: editedEmail,
                born: editedBorn,
                role: roleToSend,
                phone_number: editedTelefone,
                user_status: editedStatus as "ACTIVO" | "INACTIVO",
                avatar: "",
              }
            : user,
        );
      });

      toast.success("Usuário atualizado com sucesso!");
      setIsEditModalUserOpen(false);
      queryClient.invalidateQueries({ queryKey: ["users"] });
    } catch (error) {
      toast.error("Erro ao editar usuário!");
    }
  };

  const handleSaveNewUser = async () => {
    if (!isAdmin) {
      toast.error("Apenas administradores podem criar novos usuários!");
      return;
    }
    try {
      if (!newUser.name || !newUser.email) {
        toast.error("Preencha todos os campos obrigatórios!");
        return;
      }

      const generatedPassword = generateRandomPassword(10);

      const emailSent = await sendWelcomeEmail({
        to: newUser.email,
        name: newUser.name,
        password: generatedPassword,
      });

      if (!emailSent) {
        toast.error("Erro ao enviar email de boas-vindas. Usuário não criado.");
        return;
      }

      const userData = {
        name: newUser.name,
        email: newUser.email,
        senha: generatedPassword,
        phone_number: newUser.telefone || undefined,
        born: newUser.born ? new Date(newUser.born) : new Date(),
        role:
          (newUser.role as "ADMINISTRADOR" | "OPERADOR" | "GERENTE") ||
          "OPERADOR",
        user_status: (newUser.user_status as "ACTIVO" | "INACTIVO") || "ACTIVO",
      };

      await userRoutes.createUser(userData);

      toast.success(
        emailSent
          ? "Usuário criado com sucesso!"
          : "Usuário criado, mas houve um erro ao enviar o email de boas-vindas.",
      );
      setIsAddUserOpen(false);
      setNewUser({
        name: "",
        email: "",
        telefone: "",
        born: "",
        role: "" as "ADMINISTRADOR" | "OPERADOR" | "GERENTE",
        user_status: "",
        // senha: "",
      });
      queryClient.invalidateQueries({ queryKey: ["users"] });
    } catch (error) {
      toast.error("Erro ao adicionar usuário!");
    }
  };

  const getStatusBadge = (status: string) => {
    if (status === "ACTIVO") {
      return (
        <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-0">
          <CheckCircle2 className="w-3 h-3 mr-1" />
          Ativo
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
    } else if (role === "GERENTE") {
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

  return (
    <div className="space-y-6 p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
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
          <div className="flex items-center gap-2">
            <Badge className="bg-amber-100 text-amber-700 border-0 px-3 py-1">
              <Shield className="w-3 h-3 mr-1" />
              Modo de Visualização Apenas
            </Badge>
          </div>
        )}
      </div>

      {/* Stats Cards */}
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

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input
          placeholder="Pesquisar por nome, email ou telefone..."
          value={search}
          onChange={handleSearchChange}
          className="pl-10 border-0 shadow-sm bg-white focus-visible:ring-violet-500"
        />
      </div>

      <div className="flex space-x-2">
        <Button
          variant={viewMode === "card" ? "default" : "outline"}
          size="sm"
          onClick={() => setViewMode("card")}
        >
          <Grid />
        </Button>

        <Button
          variant={viewMode === "table" ? "default" : "outline"}
          size="sm"
          onClick={() => setViewMode("table")}
        >
          <List />
        </Button>
      </div>

      {viewMode === "table" ? (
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
                  <TableHead className="text-xs font-semibold text-gray-600">
                    Senha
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
                      colSpan={isAdmin ? 7 : 6}
                      className="text-center py-12"
                    >
                      <div className="flex flex-col items-center text-gray-500">
                        <UserCog className="w-12 h-12 mb-3 opacity-20" />
                        <p className="text-sm">Nenhum usuário encontrado</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredUsers.map((user: any) => (
                    <TableRow
                      key={user.id_user ?? user.id}
                      className="hover:bg-gray-50 transition-colors group"
                    >
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div>
                            <p className="font-medium text-sm">{user.name}</p>
                            <p className="text-xs text-gray-500">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center gap-1 text-xs text-gray-600">
                            <Phone className="w-3 h-3" />
                            {user.phone_number || "-"}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{getRoleBadge(user.role)}</TableCell>
                      <TableCell>{getStatusBadge(user.user_status)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-sm text-gray-600">
                          <Calendar className="w-3 h-3" />
                          {user.born
                            ? new Date(user.born).toLocaleDateString("pt-PT")
                            : "-"}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <code className="text-xs bg-gray-100 px-2 py-1 rounded font-mono">
                            {visiblePasswords[user.id || user.id_user]
                              ? user.senha
                              : "********"}
                          </code>
                          <Button
                            onClick={() =>
                              togglePasswordVisibility(user.id || user.id_user)
                            }
                            className="w-6 h-6 bg-transparent hover:bg-gray-100 shadow-none p-0"
                          >
                            {visiblePasswords[user.id ?? user.id_user] ? (
                              <Eye className="w-3 h-3 text-gray-600" />
                            ) : (
                              <EyeOff className="w-3 h-3 text-gray-600" />
                            )}
                          </Button>
                        </div>
                      </TableCell>
                      {isAdmin && (
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
                            <Button
                              onClick={() =>
                                handleEditUser({
                                  id: user.id ?? user?.id_user,
                                  name: user.name,
                                  email: user.email,
                                  born: user.born,
                                  telefone: user.phone_number,
                                  role: user.role,
                                  status: user.user_status,
                                })
                              }
                              className="h-8 w-8 bg-transparent hover:bg-yellow-100 shadow-none p-0"
                              title="Editar"
                            >
                              <PencilIcon className="w-4 h-4 text-yellow-600" />
                            </Button>
                            <Button
                              onClick={() =>
                                handleDelete(user.id ?? user.id_user)
                              }
                              className="h-8 w-8 bg-transparent hover:bg-red-100 shadow-none p-0"
                              title="Eliminar"
                            >
                              <Trash2Icon className="w-4 h-4 text-red-600" />
                            </Button>
                          </div>
                        </TableCell>
                      )}
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-transparent bg-transparent shadow-none flex gap-3">
          {users?.map((e: IUser, index: number) => (
            <div
              key={index}
              className="overflow-hidden rounded-lg bg-white border border-gray-200 shadow-sm transition hover:shadow-md"
            >
              <div className="flex flex-col gap-2">
                <div className="p-4 space-y-2">
                  <div className="flex items-center gap-1">
                    <div className="text-xs font-semibold text-gray-600">
                      Usuário:{" "}
                    </div>
                    <div>
                      <p className="font-medium text-sm">{e.name}</p>
                      <p className="text-xs text-gray-500">{e.email}</p>
                    </div>
                  </div>

                  <div className="flex space-y-1 items-center gap-1">
                    <div className="text-xs font-semibold text-gray-600">
                      Contacto:{" "}
                    </div>
                    <div className="flex items-center gap-1 text-xs text-gray-700">
                      <Phone className="size-3" />
                      {e.phone_number || "-"}
                    </div>
                  </div>

                  <div className="flex space-y-1 items-center gap-1">
                    <div className="text-xs font-semibold text-gray-600">
                      Função:{" "}
                    </div>
                    <p className="text-gray-700">{getRoleBadge(e.role)}</p>
                  </div>

                  <div className="flex space-y-1 items-center gap-1">
                    <div className="text-xs font-semibold text-gray-600">
                      Status:{" "}
                    </div>
                    <p className="text-gray-700">
                      {getStatusBadge(e?.user_status || "")}
                    </p>
                  </div>

                  <div className="flex space-y-1 items-center gap-1">
                    <div className="text-xs font-semibold text-gray-600">
                      Data de Nascimento:{" "}
                    </div>
                    <div className="flex items-center gap-1 text-xs text-gray-700">
                      <Calendar className="size-3" />
                      {e.born
                        ? new Date(e.born).toLocaleDateString("pt-PT")
                        : "-"}{" "}
                      ({getAgeText(e.born)})
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </Card>
      )}

      {/* MODAL EDITAR */}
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
                onValueChange={(v) => setEditedRole(v as any)}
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
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium">Status</Label>
              <Select
                value={editedStatus}
                onValueChange={(v) => setEditedStatus(v as any)}
              >
                <SelectTrigger className="focus:ring-violet-500">
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACTIVO">Ativado</SelectItem>
                  <SelectItem value="INACTIVO">Desativado</SelectItem>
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

      {/* MODAL ADICIONAR */}
      <AlertDialog open={isAddUserOpen} onOpenChange={setIsAddUserOpen}>
        <AlertDialogContent className="max-w-lg">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-violet-600" />
              Adicionar Usuário
            </AlertDialogTitle>
            <AlertDialogDescription>
              Adicione as informações do usuário e clique em "Salvar".
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="grid grid-cols-2 gap-4 py-4">
            <div className="space-y-2">
              <Label className="text-xs font-medium">Nome</Label>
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
              <Label className="text-xs font-medium">Email</Label>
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
                placeholder="(+244) 912 345 678"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium">Nascimento</Label>
              <Input
                type="date"
                value={newUser.born}
                onChange={(e) =>
                  setNewUser({ ...newUser, born: e.target.value })
                }
                className="focus-visible:ring-violet-500"
                placeholder="dd/mm/aaaa"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium">Função</Label>
              <Select
                value={newUser.role}
                onValueChange={(v) =>
                  setNewUser({ ...newUser, role: v as any })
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
            <div className="space-y-2">
              <Label className="text-xs font-medium">Estado</Label>
              <Select
                value={newUser.user_status}
                onValueChange={(v) =>
                  setNewUser({ ...newUser, user_status: v as any })
                }
              >
                <SelectTrigger className="focus:ring-violet-500">
                  <SelectValue placeholder="Selecione o estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACTIVO">Ativado</SelectItem>
                  <SelectItem value="INACTIVO">Desativado</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="mt-4 p-3 bg-blue-50 rounded-lg">
            <div className="flex items-center gap-2 text-sm text-blue-700">
              <Mail className="w-4 h-4" />
              <span>
                Uma senha será gerada automaticamente e enviada para o email do
                usuário.
              </span>
            </div>
          </div>

          <AlertDialogFooter className="gap-2 mt-4">
            <AlertDialogCancel className="hover:bg-gray-100">
              Cancelar
            </AlertDialogCancel>
            <Button
              onClick={handleSaveNewUser}
              className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700"
            >
              Criar Usuário
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
