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
import { useState } from "react";
import { toast } from "sonner";
import { api } from "@/modules/services/api/axios";

// Tipos
interface Permissao {
  id: string;
  nome: string;
  descricao: string;
  modulo: Modulo;
  acao:
    | "criar"
    | "ler"
    | "atualizar"
    | "deletar"
    | "exportar"
    | "importar"
    | "configurar";
  recurso: string;
  created_at: string;
  updated_at?: string;
}

interface Role {
  id: string;
  nome: string;
  descricao: string;
  nivel: number;
  permissoes: string[]; // IDs das permissões
  usuarios_count: number;
  created_at: string;
  updated_at?: string;
  is_default?: boolean;
  is_system?: boolean;
}

interface UsuarioRole {
  usuario_id: string;
  usuario_nome: string;
  usuario_email: string;
  perfil: string[]; // IDs dos perfil
  perfil_id: string;
}

interface Modulo {
  id: string;
  nome: string;
  icone: string;
  descricao: string;
  ordem: number;
}

// Dados mockados
const MODULOS: Modulo[] = [
  {
    id: "dashboard",
    nome: "Dashboard",
    icone: "Home",
    descricao: "Visão geral do sistema",
    ordem: 1,
  },
  {
    id: "usuarios",
    nome: "Usuários",
    icone: "Users",
    descricao: "Gerenciar usuários",
    ordem: 2,
  },
  {
    id: "clientes",
    nome: "Clientes",
    icone: "Users",
    descricao: "Gerenciar clientes",
    ordem: 3,
  },
  {
    id: "vendas",
    nome: "Vendas",
    icone: "ShoppingCart",
    descricao: "Gerenciar vendas",
    ordem: 4,
  },
  {
    id: "faturas",
    nome: "Faturas",
    icone: "FileText",
    descricao: "Gerenciar faturas",
    ordem: 5,
  },
  {
    id: "pagamentos",
    nome: "Pagamentos",
    icone: "DollarSign",
    descricao: "Gerenciar pagamentos",
    ordem: 6,
  },
  {
    id: "relatorios",
    nome: "Relatórios",
    icone: "BarChart",
    descricao: "Relatórios e análises",
    ordem: 7,
  },
  {
    id: "configuracoes",
    nome: "Configurações",
    icone: "Settings",
    descricao: "Configurações do sistema",
    ordem: 8,
  },
  {
    id: "logs",
    nome: "Logs",
    icone: "FileText",
    descricao: "Logs do sistema",
    ordem: 9,
  },
  {
    id: "backups",
    nome: "Backups",
    icone: "HardDrive",
    descricao: "Backups do sistema",
    ordem: 10,
  },
];

const ACOES = [
  { id: "criar", nome: "Criar", descricao: "Permite criar novos registros" },
  { id: "ler", nome: "Visualizar", descricao: "Permite visualizar registros" },
  { id: "atualizar", nome: "Editar", descricao: "Permite editar registros" },
  { id: "deletar", nome: "Excluir", descricao: "Permite excluir registros" },
  { id: "exportar", nome: "Exportar", descricao: "Permite exportar dados" },
  { id: "importar", nome: "Importar", descricao: "Permite importar dados" },
  {
    id: "configurar",
    nome: "Configurar",
    descricao: "Permite configurar módulos",
  },
];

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
  role,
  open,
  onClose,
  onSave,
  permissoes,
}: {
  role?: Role | null;
  open: boolean;
  onClose: () => void;
  onSave: (data: Partial<Role>) => void;
  permissoes: Permissao[];
}) => {
  const [formData, setFormData] = useState<Partial<Role>>(
    role || {
      nome: "",
      descricao: "",
      nivel: 1,
      permissoes: [],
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
            {role ? "Editar Perfil" : "Novo Perfil"}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {role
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
                      {MODULOS.map((modulo) => (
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
                            {ACOES.find((a) => a.id === permissao.acao)?.nome ||
                              permissao.acao}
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
            {role ? "Salvar Alterações" : "Criar Perfil"}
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
  perfil: Role[];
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
                        (a) => a.usuario_id === usuario.id,
                      );
                      const temRole = atribuicao?.perfil.includes(role.id);

                      return (
                        <TableCell key={role.id} className="text-center">
                          <Checkbox
                            checked={temRole}
                            onCheckedChange={() =>
                              handleToggleRole(usuario.id, role.id)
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
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedModulos, setExpandedModulos] = useState<string[]>([]);

  // Buscar perfis
  const { data: perfil, isLoading: rolesLoading } = useQuery({
    queryKey: ["perfil"],
    queryFn: async () => {
      try {
        const { data } = await api.get("/perfis");
        if (Array.isArray(data)) {
          return data;
        } else if (data?.data && Array.isArray(data.data)) {
          return data.data;
        } else {
          console.error("Erro");
          return getMockRoles();
        }
      } catch (error) {
        // Dados mockados
        console.error("Erro ao buscar perfil:", error);
        return getMockRoles();
      }
    },
  });


  // Buscar permissões
  const { data: permissoes, isLoading: permissoesLoading } = useQuery({
    queryKey: ["permissoes"],
    queryFn: async () => {
      try {
        const { data } = await api.get("/permissoes");
        if (Array.isArray(data)) {
          return data;
        } else if (data?.data && Array.isArray(data.data)) {
          return data.data;
        } else {
          console.warn("Formato inesperado da API de permissões:", data);
          return getMockPermissoes();
        }
      } catch (error) {
        console.error("Erro ao buscar permissões:", error);
        return getMockPermissoes();
      }
    },
  });

  // Buscar usuários
  const { data: usuarios } = useQuery({
    queryKey: ["users"],
    queryFn: async () => {
      try {
        const { data } = await api.get("/user/getAll");
        return data;
      } catch (error) {
        // Dados mockados
        return getMockUsuarios();
      }
    },
  });

  const toggleModulo = (moduloId: string) => {
    setExpandedModulos((prev) =>
      prev.includes(moduloId)
        ? prev.filter((id) => id !== moduloId)
        : [...prev, moduloId],
    );
  };

  const handleSaveRole = async (data: Partial<Role>) => {
    try {
      if (selectedRole) {
        // Editar
        await api.put(`/perfis/${selectedRole.id}`, data);
        toast.success("Perfil atualizado com sucesso!");
      } else {
        // Criar
        await api.post("/perfis", data);
        toast.success("Perfil criado com sucesso!");
      }
      queryClient.invalidateQueries({ queryKey: ["perfil"] });
      setIsRoleModalOpen(false);
      setSelectedRole(null);
    } catch (error) {
      console.error("Erro ao salvar perfil:", error);
      toast.error("Erro ao salvar perfil!");
    }
  };

  const handleDeleteRole = async (roleId: string) => {
    try {
      await api.delete(`/perfis/${roleId}`);
      toast.success("Perfil excluído com sucesso!");
      queryClient.invalidateQueries({ queryKey: ["perfil"] });
    } catch (error) {
      console.error("Erro ao excluir perfil:", error);
      toast.error("Erro ao excluir perfil!");
    }
  };

  const handleCloneRole = async (role: Role) => {
    try {
      const clonedRole = {
        ...role,
        id: undefined,
        nome: `${role.nome} (cópia)`,
        is_default: false,
        is_system: false,
      };
      await api.post("/perfis", clonedRole);
      toast.success("Perfil duplicado com sucesso!");
      queryClient.invalidateQueries({ queryKey: ["perfil"] });
    } catch (error) {
      console.error("Erro ao duplicar perfil:", error);
      toast.error("Erro ao duplicar perfil!");
    }
  };

  const handleSaveAtribuicoes = async (atribuicoes: UsuarioRole[]) => {
    try {
      await api.post("/perfis/atribuir", { atribuicoes });
      toast.success("Permissões atribuídas com sucesso!");
      setIsAtribuirModalOpen(false);
      queryClient.invalidateQueries({ queryKey: ["users"] });
    } catch (error) {
      console.error("Erro ao atribuir permissões:", error);
      toast.error("Erro ao atribuir permissões!");
    }
  };

  // Dados mockados
  const getMockRoles = (): Role[] => [
    {
      id: "1",
      nome: "Administrador",
      descricao: "Acesso total ao sistema",
      nivel: 1,
      permissoes: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"],
      usuarios_count: 3,
      created_at: new Date().toISOString(),
      is_system: true,
    },
    {
      id: "2",
      nome: "Gerente",
      descricao: "Gerenciar operações e relatórios",
      nivel: 2,
      permissoes: ["1", "2", "3", "4", "5", "6"],
      usuarios_count: 5,
      created_at: new Date().toISOString(),
    },
    {
      id: "3",
      nome: "Vendedor",
      descricao: "Realizar vendas e consultar clientes",
      nivel: 3,
      permissoes: ["1", "2", "3"],
      usuarios_count: 8,
      created_at: new Date().toISOString(),
    },
    {
      id: "4",
      nome: "Financeiro",
      descricao: "Gerenciar pagamentos e faturas",
      nivel: 3,
      permissoes: ["1", "4", "5", "6"],
      usuarios_count: 2,
      created_at: new Date().toISOString(),
    },
    {
      id: "5",
      nome: "Suporte",
      descricao: "Atendimento e suporte",
      nivel: 4,
      permissoes: ["1", "2"],
      usuarios_count: 4,
      created_at: new Date().toISOString(),
    },
  ];

  const getMockPermissoes = (): Permissao[] => {
    const permissoes: Permissao[] = [];
    let id = 1;

    MODULOS.forEach((modulo) => {
      ACOES.forEach((acao) => {
        permissoes.push({
          id: String(id++),
          nome: `${acao.nome} ${modulo.nome}`,
          descricao: acao.descricao,
          modulo: modulo,
          acao: acao.id as any,
          recurso: modulo.id,
          created_at: new Date().toISOString(),
        });
      });
    });

    return permissoes;
  };

  const getMockUsuarios = () => [
    { id: "1", name: "João Silva", email: "joao@exemplo.com" },
    { id: "2", name: "Maria Santos", email: "maria@exemplo.com" },
    { id: "3", name: "Pedro Oliveira", email: "pedro@exemplo.com" },
    { id: "4", name: "Ana Costa", email: "ana@exemplo.com" },
    { id: "5", name: "Carlos Souza", email: "carlos@exemplo.com" },
  ];

  const isLoading = rolesLoading || permissoesLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoaderCircle className="h-8 w-8 animate-spin text-gray-500" />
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
              setSelectedRole(null);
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
                {perfil?.length || 0} perfis configurados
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
                    {perfil
                      ?.filter(
                        (role: Role) =>
                          role.nome
                            .toLowerCase()
                            .includes(searchTerm.toLowerCase()) ||
                          role.descricao
                            .toLowerCase()
                            .includes(searchTerm.toLowerCase()),
                      )
                      .map((role: Role) => (
                        <TableRow key={role.id}>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {role.is_system ? (
                                <ShieldAlert className="h-4 w-4 text-purple-500" />
                              ) : (
                                <Shield className="h-4 w-4 text-violet-500" />
                              )}
                              <div>
                                <p className="font-medium">{role.nome}</p>
                                {role.is_system && (
                                  <Badge variant="outline" className="text-xs">
                                    Sistema
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>{role.descricao}</TableCell>
                          <TableCell>
                            <Badge variant="outline">Nível {role.nivel}</Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary">
                              {role.permissoes.length} permissões
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              {role.usuarios_count} usuários
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleCloneRole(role)}
                                title="Duplicar"
                              >
                                <Copy className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setSelectedRole(role);
                                  setIsRoleModalOpen(true);
                                }}
                                title="Editar"
                                disabled={role.is_system}
                              >
                                <PencilIcon className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDeleteRole(role.id)}
                                title="Excluir"
                                className="text-red-600 hover:text-red-700"
                                disabled={
                                  role.is_system || role.usuarios_count > 0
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
                {permissoes?.length || 0} permissões disponíveis no sistema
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
                    {permissoes?.map((permissao: Permissao) => (
                      <TableRow key={permissao.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <ModuloIcon nome={permissao.modulo.icone} />
                            {permissao.modulo.nome}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {ACOES.find((a) => a.id === permissao.acao)?.nome ||
                              permissao.acao}
                          </Badge>
                        </TableCell>
                        <TableCell>{permissao.recurso}</TableCell>
                        <TableCell className="text-sm text-gray-500">
                          {permissao.descricao}
                        </TableCell>
                        <TableCell>
                          <code className="text-xs bg-gray-100 px-1 py-0.5 rounded">
                            {permissao.id}
                          </code>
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
                      {perfil?.map((role: Role) => (
                        <TableHead
                          key={role.id}
                          className="text-center min-w-[100px]"
                        >
                          <div className="text-xs font-medium">{role.nome}</div>
                        </TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {MODULOS.map((modulo) => (
                      <>
                        <TableRow key={modulo.id} className="bg-gray-50">
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="flex items-center gap-1 font-medium"
                              onClick={() => toggleModulo(modulo.id)}
                            >
                              {expandedModulos.includes(modulo.id) ? (
                                <ChevronDown className="h-4 w-4" />
                              ) : (
                                <ChevronRight className="h-4 w-4" />
                              )}
                              <ModuloIcon nome={modulo.icone} />
                              {modulo.nome}
                            </Button>
                          </TableCell>
                          {perfil?.map((role: Role) => (
                            <TableCell key={role.id} className="text-center">
                              {/* Indicador de permissões totais do módulo */}
                              <Badge variant="outline" className="text-xs">
                                {permissoes?.filter(
                                  (p: Permissao) =>
                                    p.modulo.id === modulo.id &&
                                    role.permissoes.includes(p.id),
                                ).length || 0}
                                /{ACOES.length}
                              </Badge>
                            </TableCell>
                          ))}
                        </TableRow>
                        {expandedModulos.includes(modulo.id) &&
                          ACOES.map((acao) => (
                            <TableRow key={`${modulo.id}-${acao.id}`}>
                              <TableCell className="pl-12">
                                <div className="flex items-center gap-2">
                                  <span className="text-sm">{acao.nome}</span>
                                  <span className="text-xs text-gray-500">
                                    {acao.descricao}
                                  </span>
                                </div>
                              </TableCell>
                              {perfil?.map((role: Role) => {
                                const permissaoId = permissoes?.find(
                                  (p: Permissao) =>
                                    p.modulo.id === modulo.id &&
                                    p.acao === acao.id,
                                )?.id;
                                const temPermissao =
                                  permissaoId &&
                                  role.permissoes.includes(permissaoId);

                                return (
                                  <TableCell
                                    key={role.id}
                                    className="text-center"
                                  >
                                    {temPermissao ? (
                                      <CheckCircle2 className="h-5 w-5 text-green-500 inline" />
                                    ) : (
                                      <X className="h-5 w-5 text-red-300 inline" />
                                    )}
                                  </TableCell>
                                );
                              })}
                            </TableRow>
                          ))}
                      </>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Modais */}
      <RoleModal
        role={selectedRole}
        open={isRoleModalOpen}
        onClose={() => {
          setIsRoleModalOpen(false);
          setSelectedRole(null);
        }}
        onSave={handleSaveRole}
        permissoes={permissoes || []}
      />

      <AtribuirPermissoesModal
        open={isAtribuirModalOpen}
        onClose={() => setIsAtribuirModalOpen(false)}
        onSave={handleSaveAtribuicoes}
        usuarios={usuarios || []}
        perfil={perfil || []}
      />
    </div>
  );
};
