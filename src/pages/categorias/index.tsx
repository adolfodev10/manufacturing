import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
  PlusCircle,
  PencilIcon,
  Trash2,
  Layers,
  Search,
  LoaderCircle,
  AlertTriangle,
  ShieldAlert,
  Power,
  PowerOff,
} from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAuthStore } from "@/modules/services/store/auth-store";
import {
  categoriasRoutes,
  type Categoria,
} from "@/modules/services/api/categorias";

export default function CategoriasPage() {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const [selected, setSelected] = useState<Categoria | null>(null);
  const [formData, setFormData] = useState({ nome: "", descricao: "" });

  const role = (user?.role || "").toUpperCase();
  const canManage = role === "ADMINISTRADOR" || role === "GERENTE";

  const { data: categorias = [], isLoading } = useQuery({
    queryKey: ["categorias", "all"],
    queryFn: () => categoriasRoutes.getAll(true), // inclui inativas
    enabled: canManage,
  });

  const createMutation = useMutation({
    mutationFn: () => categoriasRoutes.create(formData),
    onSuccess: () => {
      toast.success("Categoria criada!");
      setIsCreateOpen(false);
      setFormData({ nome: "", descricao: "" });
      queryClient.invalidateQueries({ queryKey: ["categorias"] });
    },
    onError: (e: any) =>
      toast.error(
        e?.response?.data?.error ?? "Erro ao criar categoria",
      ),
  });

  const updateMutation = useMutation({
    mutationFn: () => categoriasRoutes.update(selected!.id, formData),
    onSuccess: () => {
      toast.success("Categoria actualizada!");
      setIsEditOpen(false);
      setSelected(null);
      queryClient.invalidateQueries({ queryKey: ["categorias"] });
    },
    onError: (e: any) =>
      toast.error(e?.response?.data?.error ?? "Erro ao actualizar"),
  });

  const toggleAtivoMutation = useMutation({
    mutationFn: (cat: Categoria) =>
      categoriasRoutes.update(cat.id, { ativo: !cat.ativo }),
    onSuccess: (_, cat) => {
      toast.success(
        `Categoria "${cat.nome}" ${cat.ativo ? "desativada" : "activada"}!`,
      );
      queryClient.invalidateQueries({ queryKey: ["categorias"] });
    },
    onError: (e: any) =>
      toast.error(e?.response?.data?.error ?? "Erro ao alterar estado"),
  });

  const deleteMutation = useMutation({
    mutationFn: () => categoriasRoutes.delete(selected!.id),
    onSuccess: () => {
      toast.success("Categoria eliminada!");
      setIsDeleteOpen(false);
      setSelected(null);
      queryClient.invalidateQueries({ queryKey: ["categorias"] });
    },
    onError: (e: any) =>
      toast.error(e?.response?.data?.error ?? "Erro ao eliminar"),
  });

  const filtered = categorias.filter((c) =>
    c.nome.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  if (!canManage) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-200px)]">
        <Card className="max-w-md w-full">
          <CardContent className="p-8 text-center">
            <div className="inline-flex p-4 bg-red-100 rounded-full mb-4">
              <ShieldAlert className="w-12 h-12 text-red-600" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Acesso Restrito</h3>
            <p className="text-sm text-gray-500 mb-4">
              Esta página é exclusiva para GERENTES e ADMINISTRADORES.
            </p>
            <Button
              variant="outline"
              onClick={() => window.history.back()}
            >
              Voltar
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
            Categorias
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Gira as categorias usadas nos produtos e no estoque
          </p>
        </div>
        <Button
          onClick={() => {
            setFormData({ nome: "", descricao: "" });
            setIsCreateOpen(true);
          }}
          className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white"
        >
          <PlusCircle className="w-4 h-4 mr-2" />
          Nova Categoria
        </Button>
      </div>

      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Pesquisar categoria..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-lg overflow-hidden">
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-gray-50">
              <TableRow>
                <TableHead className="text-xs font-semibold text-gray-600">
                  Nome
                </TableHead>
                <TableHead className="text-xs font-semibold text-gray-600">
                  Descrição
                </TableHead>
                <TableHead className="text-xs font-semibold text-gray-600 text-center">
                  Produtos
                </TableHead>
                <TableHead className="text-xs font-semibold text-gray-600 text-center">
                  Estoque
                </TableHead>
                <TableHead className="text-xs font-semibold text-gray-600">
                  Estado
                </TableHead>
                <TableHead className="text-xs font-semibold text-gray-600 text-right">
                  Acções
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-12">
                    <LoaderCircle className="w-6 h-6 animate-spin text-violet-600 mx-auto" />
                  </TableCell>
                </TableRow>
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="text-center py-12 text-gray-500"
                  >
                    <Layers className="w-12 h-12 mx-auto mb-3 opacity-20" />
                    <p>Nenhuma categoria encontrada</p>
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((cat) => {
                //   const totalProdutos =
                //     (cat._count?.produtos ?? 0) +
                //     (cat._count?.estoque ?? 0);

                  return (
                    <TableRow key={cat.id} className="hover:bg-gray-50">
                      <TableCell className="font-medium">{cat.nome}</TableCell>
                      <TableCell className="text-sm text-gray-600">
                        {cat.descricao || "—"}
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="outline">{cat._count?.produtos ?? 0}</Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="outline">{cat._count?.estoque ?? 0}</Badge>
                      </TableCell>
                      <TableCell>
                        {cat.ativo ? (
                          <Badge className="bg-green-100 text-green-700 border-0">
                            Activa
                          </Badge>
                        ) : (
                          <Badge className="bg-gray-100 text-gray-600 border-0">
                            Inactiva
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            title="Editar"
                            onClick={() => {
                              setSelected(cat);
                              setFormData({
                                nome: cat.nome,
                                descricao: cat.descricao ?? "",
                              });
                              setIsEditOpen(true);
                            }}
                            className="h-8 w-8 p-0 hover:bg-yellow-100"
                          >
                            <PencilIcon className="w-4 h-4 text-yellow-600" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            title={cat.ativo ? "Desactivar" : "Activar"}
                            onClick={() => toggleAtivoMutation.mutate(cat)}
                            className="h-8 w-8 p-0 hover:bg-blue-100"
                          >
                            {cat.ativo ? (
                              <PowerOff className="w-4 h-4 text-blue-600" />
                            ) : (
                              <Power className="w-4 h-4 text-blue-600" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            title="Eliminar"
                            onClick={() => {
                              setSelected(cat);
                              setIsDeleteOpen(true);
                            }}
                            className="h-8 w-8 p-0 hover:bg-red-100"
                          >
                            <Trash2 className="w-4 h-4 text-red-600" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Modal Criar */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Nova Categoria</DialogTitle>
            <DialogDescription>
              Adicione uma nova categoria ao sistema
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Nome *</Label>
              <Input
                value={formData.nome}
                onChange={(e) =>
                  setFormData({ ...formData, nome: e.target.value })
                }
                placeholder="Ex: Bebidas"
              />
            </div>
            <div className="space-y-2">
              <Label>Descrição (opcional)</Label>
              <Input
                value={formData.descricao}
                onChange={(e) =>
                  setFormData({ ...formData, descricao: e.target.value })
                }
                placeholder="Ex: Bebidas em geral"
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
              Cancelar
            </Button>
            <Button
              onClick={() => createMutation.mutate()}
              disabled={!formData.nome.trim() || createMutation.isPending}
              className="bg-violet-600 hover:bg-violet-700"
            >
              {createMutation.isPending ? (
                <LoaderCircle className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <PlusCircle className="w-4 h-4 mr-2" />
              )}
              Criar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal Editar */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Editar Categoria</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Nome *</Label>
              <Input
                value={formData.nome}
                onChange={(e) =>
                  setFormData({ ...formData, nome: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Descrição</Label>
              <Input
                value={formData.descricao}
                onChange={(e) =>
                  setFormData({ ...formData, descricao: e.target.value })
                }
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setIsEditOpen(false)}>
              Cancelar
            </Button>
            <Button
              onClick={() => updateMutation.mutate()}
              disabled={!formData.nome.trim() || updateMutation.isPending}
              className="bg-violet-600 hover:bg-violet-700"
            >
              {updateMutation.isPending ? (
                <LoaderCircle className="w-4 h-4 animate-spin mr-2" />
              ) : null}
              Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal Eliminar */}
      <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <div className="flex items-center justify-center mb-4">
              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
            </div>
            <AlertDialogTitle className="text-xl text-center">
              Eliminar Categoria
            </AlertDialogTitle>
            <AlertDialogDescription className="text-center">
              Tem certeza que deseja eliminar{" "}
              <strong className="text-red-600">{selected?.nome}</strong>?
              <br />
              <span className="text-xs text-gray-500 mt-2 block">
                Só é possível eliminar categorias sem produtos/estoque associados.
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex flex-col sm:flex-row gap-2 mt-4">
            <AlertDialogCancel className="flex-1">Cancelar</AlertDialogCancel>
            <Button
              onClick={() => deleteMutation.mutate()}
              disabled={deleteMutation.isPending}
              className="flex-1 bg-red-600 hover:bg-red-700 text-white"
            >
              {deleteMutation.isPending ? (
                <>
                  <LoaderCircle className="w-4 h-4 mr-2 animate-spin" />
                  A eliminar...
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4 mr-2" />
                  Sim, eliminar
                </>
              )}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}