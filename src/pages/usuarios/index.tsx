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
import type React from "react";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { fetchAccountTypes } from "../auth/register/combox-account";
import { toast } from "sonner";

export const Usuarios = () => {
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [isEditModalUserOpen, setIsEditModalUserOpen] = useState(false);

  const [userToEdit, setUserToEdit] = useState<IUser | null>(null);
  const [editedName, setEditedName] = useState("");
  const [editedEmail, setEditedEmail] = useState("");
  const [editedBorn, setEditedBorn] = useState("");
  const [editedRole, setEditedRole] = useState<"ADMINISTRADOR" | "OPERADOR" | "">("");
  const [editedTelefone, setEditedTelefone] = useState("");
  const [editedStatus, setEditedStatus] = useState<"ACTIVO" | "INACTIVO" | "">("");
  
  
  const [newUser, setNewUser] = useState<{
    name: string;
    email: string;
    telefone: string;
    born: string;
    role: "ADMINISTRADOR" | "OPERADOR" | "";
    status: "ACTIVO" | "INACTIVO" | "";
    password: string;
  }>({
    name: "",
    email: "",
    telefone: "",
    born: "",
    role: "",
    status: "",
    password: "",
  });
  
  const [searchParams, setSearchParams] = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const [visiblePasswords, setVisiblePasswords] = useState<
    Record<string, boolean>
  >({});

  const search = searchParams.get("search") || "";
  const queryClient = useQueryClient();


  const [, setAccountTypes] = useState<{ label: string; value: string }[]>([]);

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

  const { data: fetchedAccountTypes, isSuccess } = useQuery({
    queryKey: ["account-types"],
    queryFn: fetchAccountTypes,
    staleTime: 30000,
  });

  useEffect(() => {
    if (isSuccess && fetchedAccountTypes) {
      setAccountTypes(fetchedAccountTypes);
    }
  }, [isSuccess, fetchedAccountTypes]);

  if (!users) {
    return (
      <LoaderCircle className="m-auto animate-spin flex items-center text-black size-11" />
    );
  }

  const filteredUsers =
    users?.filter(
      (user: any) =>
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
    setEditedTelefone(user.telefone);
    setEditedStatus(user.status);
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
    if (userToEdit) {
      try {
        await userRoutes.editUser(`${userToEdit.id}`, {
            name: editedName,
            email: editedEmail,
            // send a Date object; if editedBorn is empty use the existing user's born value as Date fallback
            born: editedBorn ? new Date(editedBorn) : new Date(userToEdit.born),
            role: editedRole,
            phone_number: editedTelefone,
            user_status: editedStatus as "ACTIVO" | "INACTIVO",
          });
        toast.success("Usuário atualizado com sucesso!");
        setIsEditModalUserOpen(false);
        queryClient.invalidateQueries({ queryKey: ["users"] });
      } catch (error) {
        console.error(error);
        toast.error("Erro ao editar usuário!");
      }
    }
  };
  const handleSaveNewUser = async () => {
    try {
      await userRoutes.createUser({
        name: newUser.name,
        email: newUser.email,
        // API expects a Date; provide a Date instance (fall back to current date if input is empty)
        born: newUser.born ? new Date(newUser.born) : new Date(),
        role: newUser.role,
        phone_number: newUser.telefone,
        user_status: newUser.status as "ACTIVO" | "INACTIVO",
        password: newUser.password,
      });
      toast.success("Usuário criado com sucesso!");
      setIsAddUserOpen(false);
      setNewUser({
        name: "",
        email: "",
        telefone: "",
        born: "",
        role: "",
        status: "",
        password: "",
      });
      queryClient.invalidateQueries({ queryKey: ["users"] });
    } catch (error) {
      console.error(error);
      toast.error("Erro ao adicionar usuário!");
    }
  };
  };
   if (isLoading) {
    return (
      <LoaderCircle className="m-auto animate-spin flex items-center text-black size-11" />
    );
  }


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
            <PlusCircleIcon />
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
                  {user.born.split("T")[0].split("-").reverse().join("/")}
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
                    className="items-center bg-transparent border border-yellow-700 w-2 flex shadow-none"
                    title="Editar"
                  >
                    <PencilIcon className="w-2 h-2 text-yellow-700" />
                  </Button>
                  <Button
                    onClick={() => handleDelete(user.id ?? user.id_user)}
                    className="items-center bg-transparent border border-red-700 w-2 flex shadow-none"
                    title="Eliminar"
                  >
                    <Trash2Icon className="w-2 h-2 text-red-700" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <AlertDialog
        open={isEditModalUserOpen}
        onOpenChange={setIsEditModalUserOpen}
      >
        <AlertDialogContent className="w-[80%]">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl">
              Editar Usuário
            </AlertDialogTitle>
          </AlertDialogHeader>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name">Nome</Label>
              <Input
                id="name"
                value={editedName}
                onChange={(e) => setEditedName(e.target.value)}
              />
            </div>

            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={editedEmail}
                onChange={(e) => setEditedEmail(e.target.value)}
              />
            </div>

            <div>
              <Label htmlFor="telefone">Telefone</Label>
              <Input
                id="telefone"
                value={editedTelefone}
                onChange={(e) => setEditedTelefone(e.target.value)}
              />
            </div>

            <div>
              <Label htmlFor="born">Data de Nascimento</Label>
            <div>
              <Label>Função</Label>
              <Select value={editedRole} onValueChange={(value) => setEditedRole(value as "ADMINISTRADOR" | "OPERADOR")}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Selecione a função" />
                </SelectTrigger>
                <SelectContent>
                  {fetchedAccountTypes?.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
                  {fetchedAccountTypes?.map((type) => (
            <div>
              <Label htmlFor="status">Status</Label>
              <Select value={editedStatus} onValueChange={(value) => setEditedStatus(value as "ACTIVO" | "INACTIVO")}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Selecione o status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACTIVO">Activado</SelectItem>
                  <SelectItem value="INACTIVO">Desactivado</SelectItem>
                </SelectContent>
              </Select>
            </div>
                  <SelectValue placeholder="Selecione o status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACTIVO">Activado</SelectItem>
                  <SelectItem value="INACTIVO">Desactivado</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel className="border-black">
              Cancelar
            </AlertDialogCancel>
            <Button
              type="button"
              onClick={handleSaveEdit}
              className="bg-black text-white py-2 px-4"
            >
              Salvar
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={isAddUserOpen} onOpenChange={setIsAddUserOpen}>
        <AlertDialogContent className="w-[80%]">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl">
              Adicionar Usuário
            </AlertDialogTitle>
          </AlertDialogHeader>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name">Nome</Label>
              <Input value={newUser.name} id="name" onChange={(e)=> setNewUser({...newUser, name: e.target.value})} />
            </div>

            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={newUser.email} onChange={(e)=> setNewUser({...newUser, email: e.target.value})} />
            </div>

            <div>
              <Label htmlFor="telefone">Telefone</Label>
            <div>
              <Label htmlFor="role">Função</Label>
              <Select value={newUser.role} onValueChange={(value) => setNewUser({...newUser, role: value as "ADMINISTRADOR" | "OPERADOR"})}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Selecione a função" />
                </SelectTrigger>
                <SelectContent>
                  {fetchedAccountTypes?.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
                  {fetchedAccountTypes?.map((type) => (
            <div>
              <Label htmlFor="estados">Estado</Label>
              <Select value={newUser.status} onValueChange={(value) => setNewUser({...newUser, status: value as "ACTIVO" | "INACTIVO"})}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Selecione o estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACTIVO">Activado</SelectItem>
                  <SelectItem value="INACTIVO">Desactivado</SelectItem>
                </SelectContent>
              </Select>
            </div>
                  <SelectValue placeholder="Selecione o estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACTIVO">Activado</SelectItem>
                  <SelectItem value="INACTIVO">Desactivado</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="relative mt-4">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              value={newUser.password}
              onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
              placeholder="Senha"
              className="text-black border dark:text-white"
            />
            <Button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-transparent shadow-none hover:bg-transparent"
            >
              {showPassword ? (
                <Eye className="w-5 h-5 text-gray-500" />
              ) : (
                <EyeOff className="w-5 h-5 text-gray-500" />
              )}
            </Button>
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel className=" text-black border-black">
              Cancelar
            </AlertDialogCancel>
            <Button
              type="button"
              onClick={handleSaveNewUser}
              className="text-white"
            >
              Salvar
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};
