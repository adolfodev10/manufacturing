import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Shield,
  Users,
  PlusCircle,
  PencilIcon,
  Trash2Icon,
  Copy,
  X,
  CheckCircle2,
  Settings,
  UserCog,
  FileText,
  Home,
  ShoppingCart,
  DollarSign,
  BarChart,
  LoaderCircle,
  ChevronDown,
  ChevronRight,
  HardDrive,
  ShieldAlert,
} from "lucide-react";
import React, { useMemo, useState } from "react";
import { toast } from "sonner";
import { api } from "@/modules/services/api/axios";

// Tipos
interface Permissao {
  id: string;
  nome: string;
  descricao: string;
  modulo: {
    id: string;
    nome: string;
    icone: string;
    descricao: string;
    ordem: number;
  };
  acao: string;
  recurso: string;
  created_at: string;
  updated_at?: string;
}

interface RoleModalProps {
  perfil?: Perfil | null;
  open: boolean;
  onClose: () => void;
  onSave: (data: Partial<Perfil>) => void;
  permissoes: Permissao[];
}
interface Perfil {
  id: string;
  nome: string;
  descricao: string;
  is_default?: boolean;
  is_system?: boolean;
  permissoes: string[];
  usuarios_count: number;
  nivel: number;
  created_at: string;
  updated_at?: string;
  permissoesCount?: number;
  permissoesArray?: Permissao[];
}

interface UsuarioRole {
  usuario_id: string;
  usuario_nome: string;
  usuario_email: string;
  perfil: string[];
}

// Componente de ícone do módulo
const ModuloIcon = ({ nome }: { nome: string }) => {
  const icons: Record<string, any> = {
    Home: <Home className="h-4 w-4" />,
    Users: <Users className="h-4 w-4" />,
    ShoppingCart: <ShoppingCart className="h-4 w-4" />,
    FileText: <FileText className="h-4 w-4" />,
    DollarSign: <DollarSign className="h-4 w-4" />,
    BarChart: <BarChart className="h-4 w-4" />,
    Settings: <Settings className="h-4 w-4" />,
    HardDrive: <HardDrive className="h-4 w-4" />,
  };
  return icons[nome] || <Shield className="h-4 w-4" />;
};

// Modal de criar/editar role
const RoleModal = ({
  perfil,
  open,
  onClose,
  onSave,
  permissoes,
}: RoleModalProps) => {
  const [formData, setFormData] = useState<Partial<Perfil>>(
    perfil || {
      nome: "",
      descricao: "",
      nivel: 1,
      permissoes: [] as string[],
    },
  );

  const [selectedModulo, setSelectedModulo] = useState<string>("todos");

  const permissoesFiltradas =
    selectedModulo === "todos"
      ? permissoes
      : permissoes.filter((p) => p.modulo.id === selectedModulo);

  const handleTogglePermissao = (permissaoId: string) => {
    setFormData((prev) => ({
      ...prev,
      permissoes: prev.permissoes?.includes(permissaoId)
        ? prev.permissoes.filter((id) => id !== permissaoId)
        : [...(prev.permissoes || []), permissaoId],
    }));
  };

  const handleSelectAll = () => {
    const allIds = permissoesFiltradas.map((p) => p.id);
    setFormData((prev) => ({
      ...prev,
      permissoes: [...new Set([...(prev.permissoes || []), ...allIds])],
    }));
  };

  const handleDeselectAll = () => {
    const filteredIds = permissoesFiltradas.map((p) => p.id);
    setFormData((prev) => ({
      ...prev,
      permissoes:
        prev.permissoes?.filter((id) => !filteredIds.includes(id)) || [],
    }));
  };

  return (
    <AlertDialog open={open} onOpenChange={onClose}>
      <AlertDialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            {perfil ? "Editar Perfil" : "Novo Perfil"}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {perfil
              ? "Edite as informações e permissões do perfil"
              : "Crie um novo perfil com permissões específicas"}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="flex-1 overflow-auto py-4">
          <div className="space-y-6">
            {/* Informações básicas */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="nome">Nome do Perfil</Label>
                <Input
                  id="nome"
                  value={formData.nome}
                  onChange={(e) =>
                    setFormData({ ...formData, nome: e.target.value })
                  }
                  placeholder="Ex: Administrador"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="nivel">Nível de Acesso</Label>
                <Select
                  value={String(formData.nivel)}
                  onValueChange={(value) =>
                    setFormData({ ...formData, nivel: parseInt(value) })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o nível" />
                  </SelectTrigger>
                  <SelectContent>
                    {[1, 2, 3, 4, 5].map((nivel) => (
                      <SelectItem key={nivel} value={String(nivel)}>
                        Nível {nivel}{" "}
                        {nivel === 1
                          ? "(Mais alto)"
                          : nivel === 5
                            ? "(Mais baixo)"
                            : ""}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="descricao">Descrição</Label>
              <Input
                id="descricao"
                value={formData.descricao}
                onChange={(e) =>
                  setFormData({ ...formData, descricao: e.target.value })
                }
                placeholder="Descreva a função deste perfil"
              />
            </div>

            {/* Permissões */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>Permissões</Label>
                <div className="flex gap-2">
                  <Select
                    value={selectedModulo}
                    onValueChange={setSelectedModulo}
                  >
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Filtrar por módulo" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="todos">Todos os módulos</SelectItem>
                      {permissoes?.map((modulo) => (
                        <SelectItem key={modulo.id} value={modulo.id}>
                          {modulo.nome}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button variant="outline" size="sm" onClick={handleSelectAll}>
                    Selecionar todos
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleDeselectAll}
                  >
                    Desmarcar todos
                  </Button>
                </div>
              </div>

              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[50px]"></TableHead>
                      <TableHead>Módulo</TableHead>
                      <TableHead>Ação</TableHead>
                      <TableHead>Recurso</TableHead>
                      <TableHead>Descrição</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {permissoesFiltradas.map((permissao) => (
                      <TableRow key={permissao.id}>
                        <TableCell>
                          <Checkbox
                            checked={formData.permissoes?.includes(
                              permissao.id,
                            )}
                            onCheckedChange={() =>
                              handleTogglePermissao(permissao.id)
                            }
                          />
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <ModuloIcon nome={permissao.modulo.icone} />
                            {permissao.modulo.nome}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {permissoes.find((a) => a.id === permissao.acao)
                              ?.nome || permissao.acao}
                          </Badge>
                        </TableCell>
                        <TableCell>{permissao.recurso}</TableCell>
                        <TableCell className="text-sm text-gray-500">
                          {permissao.descricao}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          </div>
        </div>

        <AlertDialogFooter className="mt-4">
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={() => onSave(formData)}>
            {perfil ? "Salvar Alterações" : "Criar Perfil"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

// Modal de atribuir permissões a usuários
const AtribuirPermissoesModal = ({
  open,
  onClose,
  onSave,
  usuarios,
  perfil,
}: {
  open: boolean;
  onClose: () => void;
  onSave: (atribuicoes: UsuarioRole[]) => void;
  usuarios: any[];
  perfil: Perfil[];
}) => {
  const [atribuicoes, setAtribuicoes] = useState<UsuarioRole[]>([]);
  const [searchTerm, setSearchTerm] = useState("");

  const usuariosFiltrados = usuarios.filter(
    (u) =>
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const handleToggleRole = (usuarioId: string, roleId: string) => {
    setAtribuicoes((prev: any) => {
      const existing = prev.find((a: any) => a.usuario_id === usuarioId);
      if (existing) {
        if (existing.perfil.includes(roleId)) {
          return prev.map((a: any) =>
            a.usuario_id === usuarioId
              ? { ...a, perfil: a.perfil.filter((r: any) => r !== roleId) }
              : a,
          );
        } else {
          return prev.map((a: any) =>
            a.usuario_id === usuarioId
              ? { ...a, perfil: [...a.perfil, roleId] }
              : a,
          );
        }
      } else {
        const usuario = usuarios.find((u) => u.id === usuarioId);
        return [
          ...prev,
          {
            usuario_id: usuarioId,
            usuario_nome: usuario?.name || "",
            usuario_email: usuario?.email || "",
            perfil: [roleId],
          },
        ];
      }
    });
  };

  return (
    <AlertDialog open={open} onOpenChange={onClose}>
      <AlertDialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <UserCog className="h-5 w-5" />
            Atribuir Permissões a Usuários
          </AlertDialogTitle>
          <AlertDialogDescription>
            Selecione os perfis para cada usuário
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="flex-1 overflow-auto py-4">
          <div className="mb-4">
            <Input
              placeholder="Buscar usuários..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm"
            />
          </div>

          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Usuário</TableHead>
                  <TableHead>Email</TableHead>
                  {perfil.map((role) => (
                    <TableHead key={role.id} className="text-center">
                      <div className="text-xs">{role.nome}</div>
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {usuariosFiltrados.map((usuario) => (
                  <TableRow key={usuario.id}>
                    <TableCell className="font-medium">
                      {usuario.name}
                    </TableCell>
                    <TableCell>{usuario.email}</TableCell>
                    {perfil.map((role) => {
                      const atribuicao = atribuicoes.find(
                        (a) => a.usuario_nome === usuario.nome,
                      );
                      console.log("Atribuição: ", atribuicao);

                      const temRole = atribuicao?.perfil.includes(role.nome);

                      console.log("Tem Role: ", temRole);
                      return (
                        <TableCell key={role.id} className="text-center">
                          <Checkbox
                            id={role.id}
                            checked={temRole}
                            onCheckedChange={() =>
                              handleToggleRole(usuario.nome, role.nome)
                            }
                          />
                        </TableCell>
                      );
                    })}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>

        <AlertDialogFooter className="mt-4">
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={() => onSave(atribuicoes)}>
            Salvar Atribuições
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

// Componente principal
export const Permissoes = () => {
  const queryClient = useQueryClient();
  const [selectedTab, setSelectedTab] = useState("perfis");
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [isAtribuirModalOpen, setIsAtribuirModalOpen] = useState(false);
  const [selectedPerfil, setSelectedPerfil] = useState<Perfil | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedModulos, setExpandedModulos] = useState<string[]>([]);

  // Buscar perfis
  const { data: perfis = [], isLoading: perfisLoading } = useQuery({
    queryKey: ["perfis"],
    queryFn: async () => {
      const { data } = await api.get("/perfis");
      return data;
    },
  });

  const { data: permissoes = [], isLoading: permissoesLoading } = useQuery({
    queryKey: ["permissoes"],
    queryFn: async () => {
      const { data } = await api.get("/permissoes");
      return data;
    },
  });

  const permissoesArray = useMemo(() => {
    return permissoes?.data || [];
  }, [permissoes]);

  const { data: usuarios = [] } = useQuery({
    queryKey: ["usuarios"],
    queryFn: async () => {
      const { data } = await api.get("/user/getAll");
      return data;
    },
  });

  // Agrupar permissões por módulo para facilitar
  const permissoesPorModulo = useMemo<Record<string, Permissao[]>>(() => {
    if (!permissoesArray.length) return {};
    return permissoesArray.reduce(
      (acc: Record<string, Permissao[]>, permissao: Permissao) => {
        const moduloId = permissao.modulo.id;
        if (!acc[moduloId]) {
          acc[moduloId] = [];
        }
        acc[moduloId]?.push(permissao);
        return acc;
      },
      {},
    );
  }, [permissoesArray]);

  const parsePermissoes = (permissoes: any): string[] => {
    if (Array.isArray(permissoes)) {
      return permissoes;
    } else if (typeof permissoes === "string") {
      try {
        const parsed = JSON.parse(permissoes);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    }
    return [];
  };

  const perfisProcessados = useMemo(() => {
    if (!perfis?.data) return [];

    return perfis.data.map((perfil: Perfil) => ({
      ...perfil,
      permissoesArray: parsePermissoes(perfil.permissoes),
      permissoesCount: parsePermissoes(perfil.permissoes).length,
    }));
  }, [perfis]);

  const handleSavePerfil = async (data: Partial<Perfil>) => {
    try {
      if (selectedPerfil) {
        // Editar
        await api.put(`/perfis/${selectedPerfil.id}`, data);
        toast.success("Perfil atualizado com sucesso!");
      } else {
        // Criar
        await api.post("/perfis", data);
        toast.success("Perfil criado com sucesso!");
      }
      queryClient.invalidateQueries({ queryKey: ["perfis"] });
      setIsRoleModalOpen(false);
      setSelectedPerfil(null);
    } catch (error) {
      toast.error("Erro ao salvar perfil!");
    }
  };

  const handleDeletePerfil = async (perfilId: string) => {
    try {
      await api.delete(`/perfis/${perfilId}`);
      toast.success("Perfil excluído com sucesso!");
      queryClient.invalidateQueries({ queryKey: ["perfil"] });
    } catch (error) {
      console.error("Erro ao excluir perfil:", error);
      toast.error("Erro ao excluir perfil!");
    }
  };

  const handleClonePerfil = async (perfil: Perfil) => {
    try {
      const cloned = {
        ...perfil,
        id: undefined,
        nome: `${perfil.nome} (cópia)`,
        is_default: false,
        is_system: false,
      };
      await api.post("/perfis", cloned);
      toast.success("Perfil duplicado com sucesso!");
      queryClient.invalidateQueries({ queryKey: ["perfis"] });
    } catch (error) {
      toast.error("Erro ao duplicar perfil!");
    }
  };

  const handleAtribuirPerissoes = async (atribuicoes: any[]) => {
    try {
      await api.post("/perfis/atribuir", { atribuicoes });
      toast.success("Permissões atribuídas com sucesso!");
      setIsAtribuirModalOpen(false);
      queryClient.invalidateQueries({ queryKey: ["usuarios"] });
    } catch (error) {
      toast.error("Erro ao atribuir permissões!");
    }
  };

  const toggleModulo = (moduloId: string) => {
    setExpandedModulos((prev) =>
      prev.includes(moduloId)
        ? prev.filter((id) => id !== moduloId)
        : [...prev, moduloId],
    );
  };

  if (perfisLoading || permissoesLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoaderCircle className="h-8 w-8 animate-spin text-violet-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Permissões</h1>
          <p className="text-muted-foreground">
            Gerencie perfis de acesso e permissões do sistema
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setIsAtribuirModalOpen(true)}
          >
            <UserCog className="h-4 w-4 mr-2" />
            Atribuir a Usuários
          </Button>
          <Button
            onClick={() => {
              setSelectedPerfil(null);
              setIsRoleModalOpen(true);
            }}
            className="bg-violet-600 hover:bg-violet-700"
          >
            <PlusCircle className="h-4 w-4 mr-2" />
            Novo Perfil
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList>
          <TabsTrigger value="perfis">Perfis de Acesso</TabsTrigger>
          <TabsTrigger value="permissoes">Todas as Permissões</TabsTrigger>
          <TabsTrigger value="matriz">Matriz de Permissões</TabsTrigger>
        </TabsList>

        {/* Tab: Perfis */}
        <TabsContent value="perfis" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Perfis de Acesso</CardTitle>
              <CardDescription>
                {perfisProcessados?.length} perfis configurados
              </CardDescription>
              <div className="flex items-center gap-2 mt-2">
                <Input
                  placeholder="Buscar perfis..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="max-w-sm"
                />
              </div>
            </CardHeader>
            <CardContent>
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Perfil</TableHead>
                      <TableHead>Descrição</TableHead>
                      <TableHead>Nível</TableHead>
                      <TableHead>Permissões</TableHead>
                      <TableHead>Usuários</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {perfisProcessados
                      ?.filter(
                        (perfil: Perfil) =>
                          perfil.nome
                            .toLowerCase()
                            .includes(searchTerm.toLowerCase()) ||
                          perfil.descricao
                            .toLowerCase()
                            .includes(searchTerm.toLowerCase()),
                      )
                      .map((perfil: Perfil) => (
                        <TableRow key={perfil.id}>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {perfil.is_system ? (
                                <ShieldAlert className="h-4 w-4 text-purple-500" />
                              ) : (
                                <Shield className="h-4 w-4 text-violet-500" />
                              )}
                              <div>
                                <p className="font-medium">{perfil.nome}</p>
                                {perfil.is_system && (
                                  <Badge variant="outline" className="text-xs">
                                    Sistema
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>{perfil.descricao}</TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              Nível {perfil.nivel}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary">
                              {perfil.permissoesCount} permissões
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              {perfil.usuarios_count} usuários
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleClonePerfil(perfil)}
                                title="Duplicar"
                              >
                                <Copy className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setSelectedPerfil(perfil);
                                  setIsRoleModalOpen(true);
                                }}
                                title="Editar"
                                disabled={perfil.is_system}
                              >
                                <PencilIcon className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDeletePerfil(perfil.id)}
                                title="Excluir"
                                className="text-red-600 hover:text-red-700"
                                disabled={
                                  perfil.is_system || perfil.usuarios_count > 0
                                }
                              >
                                <Trash2Icon className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab: Todas as Permissões */}
        <TabsContent value="permissoes" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Todas as Permissões</CardTitle>
              <CardDescription>
                {permissoesArray?.length} permissões disponíveis no sistema
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Módulo</TableHead>
                      <TableHead>Ação</TableHead>
                      <TableHead>Recurso</TableHead>
                      <TableHead>Descrição</TableHead>
                      <TableHead>ID</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {permissoesArray?.map((permissao: Permissao) => (
                      <TableRow key={permissao.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <ModuloIcon nome={permissao.modulo.icone} />
                            {permissao.modulo.nome}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{permissao.acao}</Badge>
                        </TableCell>
                        <TableCell>{permissao.recurso}</TableCell>
                        <TableCell className="text-sm text-gray-500">
                          {permissao.descricao}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab: Matriz de Permissões */}
        <TabsContent value="matriz" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Matriz de Permissões</CardTitle>
              <CardDescription>
                Visualize todas as permissões por módulo e perfil
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="border rounded-lg overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="min-w-[200px]">
                        Módulo / Ação
                      </TableHead>
                      {perfisProcessados?.map((perfil: Perfil) => (
                        <TableHead
                          key={perfil.id}
                          className="text-center min-w-[100px]"
                        >
                          <div className="text-xs font-medium">
                            {perfil.nome}
                          </div>
                        </TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {Object.entries(permissoesPorModulo).map(
                      ([moduloId, permissoesDoModulo]) => {
                        const modulo = permissoesDoModulo[0]?.modulo;
                        if (!modulo) return null;

                        return (
                          <React.Fragment key={moduloId}>
                            <TableRow key={moduloId} className="bg-gray-50">
                              <TableCell>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="flex items-center gap-1 font-medium"
                                  onClick={() => toggleModulo(moduloId)}
                                >
                                  {expandedModulos.includes(moduloId) ? (
                                    <ChevronDown className="h-4 w-4" />
                                  ) : (
                                    <ChevronRight className="h-4 w-4" />
                                  )}
                                  <ModuloIcon nome={modulo.icone} />
                                  {modulo.nome}
                                </Button>
                              </TableCell>
                              {perfisProcessados?.map((perfil: Perfil) => (
                                <TableCell
                                  key={perfil.id}
                                  className="text-center"
                                >
                                  <Badge variant="outline" className="text-xs">
                                    {
                                      permissoesDoModulo.filter((p) =>
                                        parsePermissoes(
                                          perfil.permissoesArray,
                                        ).includes(p.id),
                                      ).length
                                    }
                                    /{permissoesDoModulo?.length}
                                  </Badge>
                                </TableCell>
                              ))}
                            </TableRow>
                            {expandedModulos.includes(moduloId) &&
                              permissoesDoModulo.map((permissao: Permissao) => (
                                <TableRow key={permissao.id}>
                                  <TableCell className="pl-12">
                                    <div className="flex items-center gap-2">
                                      <span className="text-sm">
                                        {permissao.acao}
                                      </span>
                                      <span className="text-xs text-gray-500">
                                        {permissao.descricao}
                                      </span>
                                    </div>
                                  </TableCell>
                                  {perfisProcessados?.map(
                                    (
                                      perfil: Perfil & {
                                        permissoesArray: string[];
                                      },
                                    ) => (
                                      <TableCell
                                        key={perfil.id}
                                        className="text-center"
                                      >
                                        {perfil.permissoesArray.includes(
                                          permissao.id,
                                        ) ? (
                                          <CheckCircle2 className="h-5 w-5 text-green-500 inline" />
                                        ) : (
                                          <X className="h-5 w-5 text-red-300 inline" />
                                        )}
                                      </TableCell>
                                    ),
                                  )}
                                </TableRow>
                              ))}
                          </React.Fragment>
                        );
                      },
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Modais */}
      <RoleModal
        perfil={selectedPerfil}
        open={isRoleModalOpen}
        onClose={() => {
          setIsRoleModalOpen(false);
          setSelectedPerfil(null);
        }}
        onSave={handleSavePerfil}
        permissoes={permissoesArray}
      />

      <AtribuirPermissoesModal
        open={isAtribuirModalOpen}
        onClose={() => setIsAtribuirModalOpen(false)}
        onSave={handleAtribuirPerissoes}
        usuarios={usuarios}
        perfil={perfisProcessados}
      />
    </div>
  );
};
