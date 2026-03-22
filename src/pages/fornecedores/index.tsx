import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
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
import { Textarea } from "@/components/ui/textarea";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/modules/services/store/auth-store";
import { api } from "@/modules/services/api/axios";
import {
  PlusCircle,
  PencilIcon,
  Trash2Icon,
  Search,
  Truck,
  Phone,
  Mail,
  MapPin,
  Building2,
  User,
  LoaderCircle,
  CheckCircle2,
  XCircle,
  Eye,
  Calendar,
  CreditCard,
  FileText,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useSearchParams } from "react-router-dom";

interface Fornecedor {
  id: string;
  nome: string;
  email: string;
  telefone: string;
  endereco: string;
  contato: string;
  nif: string;
  status: "ATIVO" | "INATIVO";
  tipo: "MATERIA_PRIMA" | "EMBALAGEM" | "EQUIPAMENTO" | "SERVICO";
  prazo_pagamento: number;
  created_at: string;
  updated_at: string;
}

export const Fornecedores = () => {
  const { user: currentUser } = useAuthStore();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("search") || "";

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedFornecedor, setSelectedFornecedor] = useState<Fornecedor | null>(null);

  // Form states
  const [formData, setFormData] = useState({
    nome: "",
    email: "",
    telefone: "",
    endereco: "",
    contato: "",
    nif: "",
    status: "ATIVO" as "ATIVO" | "INATIVO",
    tipo: "MATERIA_PRIMA" as "MATERIA_PRIMA" | "EMBALAGEM" | "EQUIPAMENTO" | "SERVICO",
    prazo_pagamento: 30,
  });

  // Verificar permissões
  const isAdmin = currentUser?.role === "ADMINISTRADOR";
  const isGerente = currentUser?.role === "GERENTE";
  const canEdit = isAdmin || isGerente;

  // Buscar fornecedores
  const { data: fornecedores, isLoading } = useQuery({
    queryKey: ["fornecedores"],
    queryFn: async () => {
      const response = await api.get("/fornecedores");
      return response.data?.data || [];
    },
  });

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchParams(value ? { search: value } : {});
  };

  const filteredFornecedores = fornecedores?.filter((f: Fornecedor) =>
    `${f.nome} ${f.email} ${f.telefone} ${f.nif} ${f.contato}`
      .toLowerCase()
      .includes(search.toLowerCase())
  ) ?? [];

  const handleAdd = () => {
    setFormData({
      nome: "",
      email: "",
      telefone: "",
      endereco: "",
      contato: "",
      nif: "",
      status: "ATIVO",
      tipo: "MATERIA_PRIMA",
      prazo_pagamento: 30,
    });
    setIsAddModalOpen(true);
  };

  const handleEdit = (fornecedor: Fornecedor) => {
    setSelectedFornecedor(fornecedor);
    setFormData({
      nome: fornecedor.nome,
      email: fornecedor.email,
      telefone: fornecedor.telefone,
      endereco: fornecedor.endereco || "",
      contato: fornecedor.contato || "",
      nif: fornecedor.nif || "",
      status: fornecedor.status,
      tipo: fornecedor.tipo,
      prazo_pagamento: fornecedor.prazo_pagamento,
    });
    setIsEditModalOpen(true);
  };

  const handleView = (fornecedor: Fornecedor) => {
    setSelectedFornecedor(fornecedor);
    setIsViewModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!isAdmin) {
      toast.error("Apenas administradores podem eliminar fornecedores!");
      return;
    }

    try {
      await api.delete(`/fornecedores/${id}`);
      toast.success("Fornecedor eliminado com sucesso!");
      queryClient.invalidateQueries({ queryKey: ["fornecedores"] });
    } catch (error) {
      console.error(error);
      toast.error("Erro ao eliminar fornecedor!");
    }
  };

  const handleSaveAdd = async () => {
    if (!isAdmin && !isGerente) {
      toast.error("Apenas administradores e gerentes podem criar fornecedores!");
      return;
    }

    try {
      if (!formData.nome || !formData.email || !formData.telefone) {
        toast.error("Preencha os campos obrigatórios: Nome, Email e Telefone!");
        return;
      }

      await api.post("/fornecedores", formData);
      toast.success("Fornecedor criado com sucesso!");
      setIsAddModalOpen(false);
      queryClient.invalidateQueries({ queryKey: ["fornecedores"] });
    } catch (error) {
      console.error(error);
      toast.error("Erro ao criar fornecedor!");
    }
  };

  const handleSaveEdit = async () => {
    if (!selectedFornecedor) return;

    if (!isAdmin && !isGerente) {
      toast.error("Apenas administradores e gerentes podem editar fornecedores!");
      return;
    }

    try {
      await api.put(`/fornecedores/${selectedFornecedor.id}`, formData);
      toast.success("Fornecedor atualizado com sucesso!");
      setIsEditModalOpen(false);
      queryClient.invalidateQueries({ queryKey: ["fornecedores"] });
    } catch (error) {
      console.error(error);
      toast.error("Erro ao atualizar fornecedor!");
    }
  };

  const getStatusBadge = (status: string) => {
    if (status === "ATIVO") {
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

  const getTipoBadge = (tipo: string) => {
    const tipos: Record<string, { label: string; className: string }> = {
      MATERIA_PRIMA: { label: "Matéria-Prima", className: "bg-purple-100 text-purple-700" },
      EMBALAGEM: { label: "Embalagem", className: "bg-blue-100 text-blue-700" },
      EQUIPAMENTO: { label: "Equipamento", className: "bg-amber-100 text-amber-700" },
      SERVICO: { label: "Serviço", className: "bg-teal-100 text-teal-700" },
    };
    const config = tipos[tipo] || { label: tipo, className: "bg-gray-100" };
    return (
      <Badge className={`${config.className} border-0`}>
        {config.label}
      </Badge>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoaderCircle className="h-8 w-8 animate-spin text-violet-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
            Fornecedores
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Gerencie os fornecedores da sua empresa
          </p>
        </div>
        {canEdit && (
          <Button
            onClick={handleAdd}
            className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white shadow-lg shadow-violet-200"
          >
            <PlusCircle className="w-4 h-4 mr-2" />
            Novo Fornecedor
          </Button>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card className="border-0 shadow-sm bg-gradient-to-br from-white to-violet-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Total</p>
                <p className="text-2xl font-bold text-violet-700">
                  {fornecedores?.length || 0}
                </p>
              </div>
              <div className="p-2 bg-violet-100 rounded-lg">
                <Truck className="w-5 h-5 text-violet-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-gradient-to-br from-white to-green-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Ativos</p>
                <p className="text-2xl font-bold text-green-700">
                  {fornecedores?.filter((f: Fornecedor) => f.status === "ATIVO").length || 0}
                </p>
              </div>
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-gradient-to-br from-white to-purple-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Matéria-Prima</p>
                <p className="text-2xl font-bold text-purple-700">
                  {fornecedores?.filter((f: Fornecedor) => f.tipo === "MATERIA_PRIMA").length || 0}
                </p>
              </div>
              <div className="p-2 bg-purple-100 rounded-lg">
                <Building2 className="w-5 h-5 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-gradient-to-br from-white to-amber-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Prazo Médio</p>
                <p className="text-2xl font-bold text-amber-700">
                  {Math.round(
                    fornecedores?.reduce((acc: number, f: Fornecedor) => acc + (f.prazo_pagamento || 0), 0) /
                      (fornecedores?.length || 1)
                  )} dias
                </p>
              </div>
              <div className="p-2 bg-amber-100 rounded-lg">
                <CreditCard className="w-5 h-5 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input
          placeholder="Pesquisar por nome, email, telefone, NIF ou contato..."
          value={search}
          onChange={handleSearchChange}
          className="pl-10 border-0 shadow-sm bg-white focus-visible:ring-violet-500"
        />
      </div>

      {/* Fornecedores Table */}
      <Card className="border-0 shadow-lg overflow-hidden">
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-gray-50">
              <TableRow>
                <TableHead className="text-xs font-semibold text-gray-600">
                  Fornecedor
                </TableHead>
                <TableHead className="text-xs font-semibold text-gray-600">
                  Contato
                </TableHead>
                <TableHead className="text-xs font-semibold text-gray-600">
                  NIF
                </TableHead>
                <TableHead className="text-xs font-semibold text-gray-600">
                  Tipo
                </TableHead>
                <TableHead className="text-xs font-semibold text-gray-600">
                  Prazo
                </TableHead>
                <TableHead className="text-xs font-semibold text-gray-600">
                  Status
                </TableHead>
                <TableHead className="text-xs font-semibold text-gray-600 text-right">
                  Ações
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredFornecedores.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-12">
                    <div className="flex flex-col items-center text-gray-500">
                      <Truck className="w-12 h-12 mb-3 opacity-20" />
                      <p className="text-sm">Nenhum fornecedor encontrado</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filteredFornecedores.map((fornecedor: Fornecedor) => (
                  <TableRow
                    key={fornecedor.id}
                    className="hover:bg-gray-50 transition-colors group"
                  >
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-violet-100 rounded-lg">
                          <Building2 className="w-4 h-4 text-violet-600" />
                        </div>
                        <div>
                          <p className="font-medium text-sm">{fornecedor.nome}</p>
                          <p className="text-xs text-gray-500">{fornecedor.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center gap-1 text-xs text-gray-600">
                          <Phone className="w-3 h-3" />
                          {fornecedor.telefone}
                        </div>
                        {fornecedor.contato && (
                          <div className="flex items-center gap-1 text-xs text-gray-500">
                            <User className="w-3 h-3" />
                            {fornecedor.contato}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <code className="text-xs bg-gray-100 px-2 py-1 rounded">
                        {fornecedor.nif || "-"}
                      </code>
                    </TableCell>
                    <TableCell>{getTipoBadge(fornecedor.tipo)}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="bg-gray-50">
                        {fornecedor.prazo_pagamento} dias
                      </Badge>
                    </TableCell>
                    <TableCell>{getStatusBadge(fornecedor.status)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
                        <Button
                          onClick={() => handleView(fornecedor)}
                          className="h-8 w-8 bg-transparent hover:bg-blue-100 shadow-none p-0"
                          title="Visualizar"
                        >
                          <Eye className="w-4 h-4 text-blue-600" />
                        </Button>
                        {canEdit && (
                          <>
                            <Button
                              onClick={() => handleEdit(fornecedor)}
                              className="h-8 w-8 bg-transparent hover:bg-yellow-100 shadow-none p-0"
                              title="Editar"
                            >
                              <PencilIcon className="w-4 h-4 text-yellow-600" />
                            </Button>
                            {isAdmin && (
                              <Button
                                onClick={() => handleDelete(fornecedor.id)}
                                className="h-8 w-8 bg-transparent hover:bg-red-100 shadow-none p-0"
                                title="Eliminar"
                              >
                                <Trash2Icon className="w-4 h-4 text-red-600" />
                              </Button>
                            )}
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* MODAL ADICIONAR */}
      <AlertDialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
        <AlertDialogContent className="max-w-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl flex items-center gap-2">
              <Truck className="w-5 h-5 text-violet-600" />
              Novo Fornecedor
            </AlertDialogTitle>
            <AlertDialogDescription>
              Preencha os dados do fornecedor. Campos com * são obrigatórios.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="grid grid-cols-2 gap-4 py-4">
            <div className="space-y-2 col-span-2">
              <Label className="text-xs font-medium">Nome *</Label>
              <Input
                value={formData.nome}
                onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                placeholder="Ex: Fornecedor XYZ, Lda"
                className="focus-visible:ring-violet-500"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium">Email *</Label>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="contato@fornecedor.com"
                className="focus-visible:ring-violet-500"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium">Telefone *</Label>
              <Input
                value={formData.telefone}
                onChange={(e) => setFormData({ ...formData, telefone: e.target.value })}
                placeholder="(+244) 912 345 678"
                className="focus-visible:ring-violet-500"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium">NIF</Label>
              <Input
                value={formData.nif}
                onChange={(e) => setFormData({ ...formData, nif: e.target.value })}
                placeholder="123456789"
                className="focus-visible:ring-violet-500"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium">Pessoa de Contato</Label>
              <Input
                value={formData.contato}
                onChange={(e) => setFormData({ ...formData, contato: e.target.value })}
                placeholder="João Silva"
                className="focus-visible:ring-violet-500"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium">Tipo de Fornecedor *</Label>
              <Select
                value={formData.tipo}
                onValueChange={(v) => setFormData({ ...formData, tipo: v as any })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="MATERIA_PRIMA">Matéria-Prima</SelectItem>
                  <SelectItem value="EMBALAGEM">Embalagem</SelectItem>
                  <SelectItem value="EQUIPAMENTO">Equipamento</SelectItem>
                  <SelectItem value="SERVICO">Serviço</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium">Prazo de Pagamento (dias)</Label>
              <Input
                type="number"
                value={formData.prazo_pagamento}
                onChange={(e) => setFormData({ ...formData, prazo_pagamento: parseInt(e.target.value) })}
                className="focus-visible:ring-violet-500"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium">Status</Label>
              <Select
                value={formData.status}
                onValueChange={(v) => setFormData({ ...formData, status: v as any })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ATIVO">Ativo</SelectItem>
                  <SelectItem value="INATIVO">Inativo</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 col-span-2">
              <Label className="text-xs font-medium">Endereço</Label>
              <Textarea
                value={formData.endereco}
                onChange={(e) => setFormData({ ...formData, endereco: e.target.value })}
                placeholder="Rua, número, bairro, cidade, província"
                rows={2}
                className="focus-visible:ring-violet-500"
              />
            </div>
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <Button
              onClick={handleSaveAdd}
              className="bg-gradient-to-r from-violet-600 to-purple-600"
            >
              Criar Fornecedor
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* MODAL EDITAR */}
      <AlertDialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <AlertDialogContent className="max-w-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl flex items-center gap-2">
              <PencilIcon className="w-5 h-5 text-yellow-600" />
              Editar Fornecedor
            </AlertDialogTitle>
            <AlertDialogDescription>
              Edite as informações do fornecedor.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="grid grid-cols-2 gap-4 py-4">
            <div className="space-y-2 col-span-2">
              <Label className="text-xs font-medium">Nome *</Label>
              <Input
                value={formData.nome}
                onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                className="focus-visible:ring-violet-500"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium">Email *</Label>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="focus-visible:ring-violet-500"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium">Telefone *</Label>
              <Input
                value={formData.telefone}
                onChange={(e) => setFormData({ ...formData, telefone: e.target.value })}
                className="focus-visible:ring-violet-500"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium">NIF</Label>
              <Input
                value={formData.nif}
                onChange={(e) => setFormData({ ...formData, nif: e.target.value })}
                className="focus-visible:ring-violet-500"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium">Pessoa de Contato</Label>
              <Input
                value={formData.contato}
                onChange={(e) => setFormData({ ...formData, contato: e.target.value })}
                className="focus-visible:ring-violet-500"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium">Tipo de Fornecedor</Label>
              <Select
                value={formData.tipo}
                onValueChange={(v) => setFormData({ ...formData, tipo: v as any })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="MATERIA_PRIMA">Matéria-Prima</SelectItem>
                  <SelectItem value="EMBALAGEM">Embalagem</SelectItem>
                  <SelectItem value="EQUIPAMENTO">Equipamento</SelectItem>
                  <SelectItem value="SERVICO">Serviço</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium">Prazo de Pagamento (dias)</Label>
              <Input
                type="number"
                value={formData.prazo_pagamento}
                onChange={(e) => setFormData({ ...formData, prazo_pagamento: parseInt(e.target.value) })}
                className="focus-visible:ring-violet-500"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium">Status</Label>
              <Select
                value={formData.status}
                onValueChange={(v) => setFormData({ ...formData, status: v as any })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ATIVO">Ativo</SelectItem>
                  <SelectItem value="INATIVO">Inativo</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 col-span-2">
              <Label className="text-xs font-medium">Endereço</Label>
              <Textarea
                value={formData.endereco}
                onChange={(e) => setFormData({ ...formData, endereco: e.target.value })}
                rows={2}
                className="focus-visible:ring-violet-500"
              />
            </div>
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <Button
              onClick={handleSaveEdit}
              className="bg-gradient-to-r from-violet-600 to-purple-600"
            >
              Salvar Alterações
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* MODAL VISUALIZAR */}
      <AlertDialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
        <AlertDialogContent className="max-w-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl flex items-center gap-2">
              <Building2 className="w-5 h-5 text-blue-600" />
              Detalhes do Fornecedor
            </AlertDialogTitle>
            <AlertDialogDescription>
              Informações completas do fornecedor
            </AlertDialogDescription>
          </AlertDialogHeader>

          {selectedFornecedor && (
            <div className="space-y-4 py-4">
              <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg">
                <div className="p-3 bg-violet-100 rounded-xl">
                  <Building2 className="w-8 h-8 text-violet-600" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold">{selectedFornecedor.nome}</h3>
                  <div className="flex gap-2 mt-1">
                    {getTipoBadge(selectedFornecedor.tipo)}
                    {getStatusBadge(selectedFornecedor.status)}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-xs text-gray-500">Email</Label>
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="w-4 h-4 text-gray-400" />
                    {selectedFornecedor.email}
                  </div>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-gray-500">Telefone</Label>
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="w-4 h-4 text-gray-400" />
                    {selectedFornecedor.telefone}
                  </div>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-gray-500">NIF</Label>
                  <div className="flex items-center gap-2 text-sm">
                    <FileText className="w-4 h-4 text-gray-400" />
                    {selectedFornecedor.nif || "-"}
                  </div>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-gray-500">Pessoa de Contato</Label>
                  <div className="flex items-center gap-2 text-sm">
                    <User className="w-4 h-4 text-gray-400" />
                    {selectedFornecedor.contato || "-"}
                  </div>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-gray-500">Prazo de Pagamento</Label>
                  <div className="flex items-center gap-2 text-sm">
                    <CreditCard className="w-4 h-4 text-gray-400" />
                    {selectedFornecedor.prazo_pagamento} dias
                  </div>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-gray-500">Cadastrado em</Label>
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    {new Date(selectedFornecedor.created_at).toLocaleDateString("pt-PT")}
                  </div>
                </div>
                <div className="space-y-1 col-span-2">
                  <Label className="text-xs text-gray-500">Endereço</Label>
                  <div className="flex items-start gap-2 text-sm">
                    <MapPin className="w-4 h-4 text-gray-400 mt-0.5" />
                    {selectedFornecedor.endereco || "Não informado"}
                  </div>
                </div>
              </div>
            </div>
          )}

          <AlertDialogFooter>
            <AlertDialogCancel>Fechar</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};