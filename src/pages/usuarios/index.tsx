import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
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
import { userRoutes } from "@/modules/services/api/user";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Eye,
  EyeOff,
  LoaderCircle,
  PencilIcon,
  PlusCircleIcon,
  Trash2Icon,
} from "lucide-react";
import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { fetchAccountTypes } from "../auth/register/combox-account";
import { toast } from "sonner";

interface IUser {
  id: string;
  name: string;
  email: string;
  born: string;
  telefone: string;
  phone_number?: string;
  role: "ADMINISTRADOR" | "OPERADOR";
  status: "ACTIVO" | "INACTIVO";
  user_status?: "ACTIVO" | "INACTIVO";
  senha?: string;
}

export const Usuarios = () => {
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [isEditModalUserOpen, setIsEditModalUserOpen] = useState(false);

  const [userToEdit, setUserToEdit] = useState<IUser | null>(null);
  const [editedName, setEditedName] = useState("");
  const [editedEmail, setEditedEmail] = useState("");
  const [editedBorn, setEditedBorn] = useState("");
  const [editedRole, setEditedRole] = useState<
    "ADMINISTRADOR" | "OPERADOR" | ""
  >("");
  const [editedTelefone, setEditedTelefone] = useState("");
  const [editedStatus, setEditedStatus] = useState<"ACTIVO" | "INACTIVO" | "">(
    ""
  );

  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    telefone: "",
    born: "",
    role: "" as "ADMINISTRADOR" | "OPERADOR" | "",
    user_status: "" as "ACTIVO" | "INACTIVO" | "",
    password: "",
  });

  const [searchParams, setSearchParams] = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const [visiblePasswords, setVisiblePasswords] = useState<
    Record<string, boolean>
  >({});
  const queryClient = useQueryClient();
  const search = searchParams.get("search") || "";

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

  const { data: fetchedAccountTypes } = useQuery({
    queryKey: ["account-types"],
    queryFn: fetchAccountTypes,
    staleTime: 30000,
  });

  if (isLoading) {
    return (
      <LoaderCircle className="m-auto animate-spin flex items-center text-black size-11" />
    );
  }

  const filteredUsers =
    users?.filter((user: any) =>
      `${user.name} ${user.email} ${user.phone_number}`
        .toLowerCase()
        .includes(search.toLowerCase())
    ) ?? [];

  const handleEditUser = (user: IUser) => {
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
    try {
      await userRoutes.deleteUser(userId);
      toast.success("Usuário eliminado com sucesso!");
      queryClient.invalidateQueries({ queryKey: ["users"] });
    } catch (error) {
      console.error(error);
      toast.error("Erro ao apagar usuário.");
    }
  };

  const handleSaveEdit = async () => {
    if (!userToEdit) return;

    try {
      const roleToSend = editedRole === "ADMINISTRADOR" || 
      editedRole === "OPERADOR" ? editedRole : "OPERADOR";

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
        if(!oldData) return  [];
        return oldData.map((user: IUser) =>
          user.id === userToEdit.id ? {
            ...user,
            name: editedName,
            email: editedEmail,
            born: editedBorn,
            role: roleToSend,
            phone_number: editedTelefone,
            user_status: editedStatus as "ACTIVO" | "INACTIVO",
            avatar: "",
          } : user
        )})
        
      toast.success("Usuário atualizado com sucesso!");
      setIsEditModalUserOpen(false);
      queryClient.invalidateQueries({ queryKey: ["users"] });

    } catch (error) {
      console.error(error);
      toast.error("Erro ao editar usuário!");
    }
  };

  const handleSaveNewUser = async () => {
    try {
      if(!newUser.name || !newUser.email || !newUser.password) {
        toast.error("Preencha todos os campos obrigatórios!");
        return;
      }

      if(newUser.password.length < 6) {
        toast.error("A senha deve conter pelo menos 6 caracteres!");
        return;
      }

      const userData = {
        name: newUser.name,
        email: newUser.email,
        password: newUser.password,
        phone_number: newUser.telefone || undefined,
        born: newUser.born ? new Date(newUser.born) : new Date(),
        role: (newUser.role as "ADMINISTRADOR" | "OPERADOR") || "OPERADOR",
        user_status: (newUser.user_status as "ACTIVO" | "INACTIVO") || "ACTIVO",
      };

      await userRoutes.createUser(userData);

      toast.success("Usuário criado com sucesso!");
      setIsAddUserOpen(false);
      setNewUser({
        name: "",
        email: "",
        telefone: "",
        born: "",
        role: "",
        user_status: "",
        password: "",

      });
      queryClient.invalidateQueries({ queryKey: ["users"] });
    } catch (error) {
      console.error(error);
      toast.error("Erro ao adicionar usuário!");
    }
  };

  return (
    <>
      <div className="flex flex-col w-full">
        <div className="items-center flex justify-between gap-3">
          <Input
            placeholder="Pesquisar Usuários"
            value={search}
            onChange={handleSearchChange}
          />
          <Button
            onClick={handleAddUser}
            className="bg-black text-white text-sm font-thin"
          >
            <PlusCircleIcon className="mr-1" />
            Adicionar Usuário
          </Button>
        </div>

        <Table className="py-4 my-4 overflow-x-auto w-full">
          <TableHeader>
            <TableRow className="text-xs">
              <TableHead>Nome</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Telefone</TableHead>
              <TableHead>Senha</TableHead>
              <TableHead>Nascimento</TableHead>
              <TableHead>Função</TableHead>
              <TableHead>...</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredUsers.map((user: any) => (
              <TableRow key={user.id_user ?? user.id} className="text-xs">
                <TableCell>{user.name}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>{user.phone_number}</TableCell>
                <TableCell className="flex items-center gap-2">
                  <p className="truncate max-w-[100px]">
                    {visiblePasswords[user.id || user.id_user]
                      ? user.senha
                      : "********"}
                  </p>
                  <Button
                    onClick={() =>
                      togglePasswordVisibility(user.id || user.id_user)
                    }
                    className="w-6 bg-transparent shadow-none h-6 p-0"
                  >
                    {visiblePasswords[user.id ?? user.id_user] ? (
                      <Eye className="size-4 text-gray-700" />
                    ) : (
                      <EyeOff className="size-4 text-gray-700" />
                    )}
                  </Button>
                </TableCell>

                <TableCell>
                  {user.born
                    ? user.born.split("T")[0].split("-").reverse().join("/")
                    : "-"}
                </TableCell>
                <TableCell>{user.role}</TableCell>
                <TableCell className="flex gap-2 justify-center m-auto items-center">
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
                    className="items-center bg-transparent border border-yellow-700 shadow-none p-1"
                    title="Editar"
                  >
                    <PencilIcon className="w-4 h-4 text-yellow-700" />
                  </Button>
                  <Button
                    onClick={() => handleDelete(user.id ?? user.id_user)}
                    className="items-center bg-transparent border border-red-700 shadow-none p-1"
                    title="Eliminar"
                  >
                    <Trash2Icon className="w-4 h-4 text-red-700" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* MODAL EDITAR */}
      <AlertDialog
        open={isEditModalUserOpen}
        onOpenChange={setIsEditModalUserOpen}
      >
        <AlertDialogContent className="w-[80%] max-w-lg">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl">
              Editar Usuário
            </AlertDialogTitle>
          </AlertDialogHeader>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Nome</Label>
              <Input
                value={editedName}
                onChange={(e) => setEditedName(e.target.value)}
              />
            </div>
            <div>
              <Label>Email</Label>
              <Input
                type="email"
                value={editedEmail}
                onChange={(e) => setEditedEmail(e.target.value)}
              />
            </div>
            <div>
              <Label>Telefone</Label>
              <Input
                value={editedTelefone}
                onChange={(e) => setEditedTelefone(e.target.value)}
              />
            </div>
            <div>
              <Label>Data de Nascimento</Label>
              <Input
                type="date"
                value={editedBorn}
                onChange={(e) => setEditedBorn(e.target.value)}
              />
            </div>
            <div>
              <Label>Função</Label>
              <Select
                value={newUser.role}
                onValueChange={(v) => setNewUser({ ...newUser, role: v as any })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione a função" />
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
            <div>
              <Label>Status</Label>
              <Select
                value={editedStatus}
                onValueChange={(v) => setEditedStatus(v as any)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACTIVO">Ativado</SelectItem>
                  <SelectItem value="INACTIVO">Desativado</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <Button onClick={handleSaveEdit} className="bg-black text-white">
              Salvar
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* MODAL ADICIONAR */}
      <AlertDialog open={isAddUserOpen} onOpenChange={setIsAddUserOpen}>
        <AlertDialogContent className="w-[80%] max-w-lg">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl">
              Adicionar Usuário
            </AlertDialogTitle>
          </AlertDialogHeader>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Nome</Label>
              <Input
                value={newUser.name}
                onChange={(e) =>
                  setNewUser({ ...newUser, name: e.target.value })
                }
              />
            </div>
            <div>
              <Label>Email</Label>
              <Input
                type="email"
                value={newUser.email}
                onChange={(e) =>
                  setNewUser({ ...newUser, email: e.target.value })
                }
              />
            </div>
            <div>
              <Label>Telefone</Label>
              <Input
                value={newUser.telefone}
                onChange={(e) =>
                  setNewUser({ ...newUser, telefone: e.target.value })
                }
              />
            </div>
            <div>
              <Label>Data de Nascimento</Label>
              <Input
                type="date"
                value={newUser.born}
                onChange={(e) =>
                  setNewUser({ ...newUser, born: e.target.value })
                }
              />
            </div>
            <div>
              <Label>Função</Label>
              <Select
                value={newUser.role}
                onValueChange={(v) =>
                  setNewUser({ ...newUser, role: v as any })
                }
              >
                <SelectTrigger>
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
            <div>
              <Label>Estado</Label>
              <Select
                value={newUser.user_status}
                onValueChange={(v) =>
                  setNewUser({ ...newUser, user_status: v as any })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACTIVO">Ativado</SelectItem>
                  <SelectItem value="INACTIVO">Desativado</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="relative mt-4">
            <Input
              type={showPassword ? "text" : "password"}
              value={newUser.password}
              onChange={(e) =>
                setNewUser({ ...newUser, password: e.target.value })
              }
              placeholder="Senha"
            />
            <Button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-transparent shadow-none"
            >
              {showPassword ? (
                <Eye className="w-5 h-5 text-gray-500" />
              ) : (
                <EyeOff className="w-5 h-5 text-gray-500" />
              )}
            </Button>
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <Button onClick={handleSaveNewUser} className="bg-black text-white">
              Salvar
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};
