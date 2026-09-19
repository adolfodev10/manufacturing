import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { format, parseISO } from "date-fns";
import { pt } from "date-fns/locale";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Plus,
  Search,
  ClipboardList,
  CheckCircle2,
  AlertTriangle,
  LoaderCircle,
  Eye,
  Trash2,
  Lock,
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  Boxes,
  DollarSign,
  History,
  Save,
  FileText,
} from "lucide-react";

import { inventarioRoutes, type Inventario, type InventarioItem } from "@/modules/services/api/inventario";
import { productRoutes } from "@/modules/services/api/product";
import { useAuthStore } from "@/modules/services/store/auth-store";

const formatCurrency = (value: number) =>
  value?.toLocaleString("pt-PT", {
    style: "currency",
    currency: "AOA",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const formatDate = (date: string | Date) => {
  const d = typeof date === "string" ? parseISO(date) : date;
  return format(d, "dd/MM/yyyy 'às' HH:mm", { locale: pt });
};

export const InventarioPage = () => {
  const user = useAuthStore();
  const queryClient = useQueryClient();

  const [view, setView] = useState<"list" | "counting" | "detail">("list");
  const [selectedInventario, setSelectedInventario] = useState<string | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [finalizeModalOpen, setFinalizeModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [newObservacoes, setNewObservacoes] = useState("");
  const [newCategoria, setNewCategoria] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("todos");
  const [filterDivergencia, setFilterDivergencia] = useState("todos");

  const [countingInputs, setCountingInputs] = useState<Record<string, string>>({});
  const [itemObservacoes, setItemObservacoes] = useState<Record<string, string>>({});

  const { data: listData, isLoading: loadingList } = useQuery({
    queryKey: ["inventarios", filterStatus],
    queryFn: () =>
      inventarioRoutes.list({
        status: filterStatus === "todos" ? undefined : filterStatus,
        limit: 100,
      }),
    enabled: view === "list",
  });

  const { data: detalheData, isLoading: loadingDetail } = useQuery({
    queryKey: ["inventario", selectedInventario],
    queryFn: () => inventarioRoutes.getById(selectedInventario!),
    enabled: !!selectedInventario,
  });

  const { data: produtosData } = useQuery({
    queryKey: ["produtos-categorias"],
    queryFn: async () => {
      const res = await productRoutes.getAll();
      return res || [];
    },
  });

  const categorias = useMemo(() => {
    if (!produtosData) return [];
    const set = new Set<string>();
    produtosData.forEach((p: any) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set).sort();
  }, [produtosData]);

  const createMutation = useMutation({
    mutationFn: (payload: { responsavel_id: string; responsavel_nome: string; observacoes?: string; categoria?: string }) =>
      inventarioRoutes.create(payload),
    onSuccess: (res) => {
      toast.success("Inventário criado com sucesso");
      queryClient.invalidateQueries({ queryKey: ["inventarios"] });
      setCreateModalOpen(false);
      setNewObservacoes("");
      setNewCategoria("");
      if (res?.data?.id) {
        setSelectedInventario(res.data.id);
        setView("counting");
      }
    },
    onError: () => toast.error("Erro ao criar inventário"),
  });

  const updateItemMutation = useMutation({
    mutationFn: ({ itemId, quantidade, observacao }: { itemId: string; quantidade: number; observacao?: string }) =>
      inventarioRoutes.updateItem(itemId, { quantidade_contada: quantidade, observacao }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["inventario", selectedInventario] });
    },
    onError: () => toast.error("Erro ao atualizar item"),
  });

  const finalizeMutation = useMutation({
    mutationFn: ({ id, usuario_id, observacoes }: { id: string; usuario_id: string; observacoes?: string }) =>
      inventarioRoutes.finalize(id, { usuario_id, observacoes }),
    onSuccess: (res) => {
      const { corretos, divergentes, valorTotal } = res.data;
      toast.success(
        `Inventário finalizado: ${corretos} corretos, ${divergentes} com divergência (${formatCurrency(valorTotal)})`
      );
      queryClient.invalidateQueries({ queryKey: ["inventarios"] });
      queryClient.invalidateQueries({ queryKey: ["inventario", selectedInventario] });
      queryClient.invalidateQueries({ queryKey: ["produtos-vendidos"] });
      setFinalizeModalOpen(false);
      setView("detail");
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || "Erro ao finalizar inventário";
      toast.error(message);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => inventarioRoutes.delete(id),
    onSuccess: () => {
      toast.success("Inventário excluído");
      queryClient.invalidateQueries({ queryKey: ["inventarios"] });
      setDeleteModalOpen(false);
      setDeleteId(null);
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Erro ao excluir");
    },
  });

  const handleSaveItem = (item: InventarioItem) => {
    const raw = countingInputs[item.id];
    if (raw === undefined || raw === "") return;
    const quantidade = parseInt(raw);
    if (isNaN(quantidade) || quantidade < 0) {
      toast.error("Quantidade inválida");
      return;
    }
    updateItemMutation.mutate({
      itemId: item.id,
      quantidade,
      observacao: itemObservacoes[item.id],
    });
  };

  const handleFinalize = () => {
    if (!selectedInventario) return;
    const userId = user?.user?.id_user || user?.user?.email || "sistema";
    finalizeMutation.mutate({
      id: selectedInventario,
      usuario_id: userId,
      observacoes: detalheData?.data?.observacoes || undefined,
    });
  };

  const handleCreate = () => {
    const userId = user?.user?.id_user || user?.user?.email || "sistema";
    const userName = user?.user?.name || "Sistema";
    createMutation.mutate({
      responsavel_id: userId,
      responsavel_nome: userName,
      observacoes: newObservacoes || undefined,
      categoria: newCategoria === "todas" || newCategoria === "" ? undefined : newCategoria,
    });
  };

  const inventario: Inventario | null = detalheData?.data || null;

  const itensFiltrados: InventarioItem[] = useMemo(() => {
    if (!inventario?.itens) return [];
    return inventario.itens.filter((item) => {
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        if (
          !item.produto_nome.toLowerCase().includes(term) &&
          !(item.produto_categoria || "").toLowerCase().includes(term)
        ) {
          return false;
        }
      }
      if (filterDivergencia === "corretos" && item.divergencia !== 0) return false;
      if (filterDivergencia === "divergentes" && item.divergencia === 0) return false;
      if (filterDivergencia === "sobra" && item.divergencia <= 0) return false;
      if (filterDivergencia === "falta" && item.divergencia >= 0) return false;
      return true;
    });
  }, [inventario, searchTerm, filterDivergencia]);

  const contagemStats = useMemo(() => {
    if (!inventario?.itens) return { contados: 0, corretos: 0, divergentes: 0, valor: 0, sobras: 0, faltas: 0 };
    const itens = inventario.itens;
    const contados = itens.filter((i) => countingInputs[i.id] !== undefined || i.quantidade_contada > 0).length;
    const corretos = itens.filter((i) => i.divergencia === 0 && i.quantidade_contada > 0).length;
    const divergentes = itens.filter((i) => i.divergencia !== 0).length;
    const valor = itens.reduce((acc, i) => acc + Number(i.valor_divergencia), 0);
    const sobras = itens.filter((i) => i.divergencia > 0).length;
    const faltas = itens.filter((i) => i.divergencia < 0).length;
    return { contados, corretos, divergentes, valor, sobras, faltas };
  }, [inventario, countingInputs]);

  const resetCountState = () => {
    setCountingInputs({});
    setItemObservacoes({});
  };

  if (view === "counting" && selectedInventario) {
    if (loadingDetail) {
      return (
        <div className="flex items-center justify-center h-96">
          <LoaderCircle className="w-8 h-8 animate-spin text-violet-600" />
        </div>
      );
    }

    if (!inventario) {
      return (
        <div className="p-6">
          <Button variant="outline" onClick={() => { setView("list"); setSelectedInventario(null); }}>
            <ArrowLeft className="w-4 h-4 mr-2" /> Voltar
          </Button>
          <Card className="mt-4">
            <CardContent className="p-12 text-center text-gray-500">
              Inventário não encontrado
            </CardContent>
          </Card>
        </div>
      );
    }

    return (
      <div className="space-y-4 p-4 md:p-6 bg-gradient-to-br from-slate-50 to-slate-100 min-h-screen">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => { setView("list"); setSelectedInventario(null); resetCountState(); }}
            >
              <ArrowLeft className="w-4 h-4 mr-2" /> Voltar
            </Button>
            <div>
              <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-violet-600" />
                Contagem — {inventario.numero}
              </h1>
              <p className="text-xs text-gray-500 mt-0.5">
                Responsável: {inventario.responsavel_nome} · Início: {formatDate(inventario.data_inicio)}
              </p>
            </div>
          </div>
          <Button
            onClick={() => setFinalizeModalOpen(true)}
            disabled={finalizeMutation.isPending || inventario.status === "FINALIZADO"}
            className="bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white"
          >
            <CheckCircle2 className="w-4 h-4 mr-2" />
            Finalizar Inventário
          </Button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold">Total Itens</p>
                  <p className="text-xl font-bold text-gray-900 mt-1">{inventario.itens?.length || 0}</p>
                </div>
                <Boxes className="w-5 h-5 text-gray-400" />
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold">Contados</p>
                  <p className="text-xl font-bold text-blue-600 mt-1">{contagemStats.contados}</p>
                </div>
                <ClipboardList className="w-5 h-5 text-blue-400" />
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold">Corretos</p>
                  <p className="text-xl font-bold text-emerald-600 mt-1">{contagemStats.corretos}</p>
                </div>
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold">Divergentes</p>
                  <p className="text-xl font-bold text-orange-600 mt-1">{contagemStats.divergentes}</p>
                </div>
                <AlertTriangle className="w-5 h-5 text-orange-400" />
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold">Valor Div.</p>
                  <p className="text-sm font-bold text-red-600 mt-1">{formatCurrency(contagemStats.valor)}</p>
                </div>
                <DollarSign className="w-5 h-5 text-red-400" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="border-0 shadow-sm">
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-3">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Pesquisar produto ou categoria..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={filterDivergencia} onValueChange={setFilterDivergencia}>
                <SelectTrigger className="w-full md:w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos</SelectItem>
                  <SelectItem value="corretos">Só corretos</SelectItem>
                  <SelectItem value="divergentes">Só divergentes</SelectItem>
                  <SelectItem value="sobra">Só sobras (+)</SelectItem>
                  <SelectItem value="falta">Só faltas (−)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-gray-50">
                <TableRow>
                  <TableHead className="text-xs font-semibold">Produto</TableHead>
                  <TableHead className="text-xs font-semibold">Categoria</TableHead>
                  <TableHead className="text-xs font-semibold text-center">Sistema</TableHead>
                  <TableHead className="text-xs font-semibold text-center w-32">Contado</TableHead>
                  <TableHead className="text-xs font-semibold text-center">Divergência</TableHead>
                  <TableHead className="text-xs font-semibold text-right">Valor Div.</TableHead>
                  <TableHead className="text-xs font-semibold w-40">Observação</TableHead>
                  <TableHead className="text-xs font-semibold text-right w-24">Ação</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {itensFiltrados.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-12 text-gray-500">
                      Nenhum produto encontrado
                    </TableCell>
                  </TableRow>
                ) : (
                  itensFiltrados.map((item) => {
                    const isSaved = item.quantidade_contada > 0 || item.divergencia !== 0;
                    const inputValue = countingInputs[item.id] ?? (isSaved ? String(item.quantidade_contada) : "");
                    const isDirty = countingInputs[item.id] !== undefined && countingInputs[item.id] !== String(item.quantidade_contada);

                    const divColor =
                      item.divergencia === 0
                        ? "text-gray-400"
                        : item.divergencia > 0
                          ? "text-blue-600"
                          : "text-red-600";

                    return (
                      <TableRow key={item.id} className="hover:bg-gray-50">
                        <TableCell className="font-medium text-sm">{item.produto_nome}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-xs">
                            {item.produto_categoria || "—"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center font-mono text-sm text-gray-500">
                          {item.quantidade_sistema}
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            min={0}
                            value={inputValue}
                            onChange={(e) => {
                              const val = e.target.value;
                              setCountingInputs((prev) => ({ ...prev, [item.id]: val }));
                            }}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") handleSaveItem(item);
                            }}
                            placeholder="0"
                            disabled={inventario.status === "FINALIZADO"}
                            className={`h-9 text-center font-mono ${isDirty ? "border-violet-500 ring-1 ring-violet-200" : ""}`}
                          />
                        </TableCell>
                        <TableCell className={`text-center font-mono font-bold ${divColor}`}>
                          {item.divergencia > 0 ? `+${item.divergencia}` : item.divergencia}
                        </TableCell>
                        <TableCell className="text-right font-mono text-sm">
                          {Number(item.valor_divergencia) > 0 ? formatCurrency(Number(item.valor_divergencia)) : "—"}
                        </TableCell>
                        <TableCell>
                          <Input
                            type="text"
                            value={itemObservacoes[item.id] ?? (item.observacao || "")}
                            onChange={(e) =>
                              setItemObservacoes((prev) => ({ ...prev, [item.id]: e.target.value }))
                            }
                            placeholder="—"
                            disabled={inventario.status === "FINALIZADO"}
                            className="h-9 text-xs"
                          />
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="sm"
                            variant={isDirty ? "default" : "outline"}
                            onClick={() => handleSaveItem(item)}
                            disabled={
                              inventario.status === "FINALIZADO" ||
                              inputValue === "" ||
                              updateItemMutation.isPending
                            }
                            className={`h-8 ${isDirty ? "bg-violet-600 hover:bg-violet-700" : ""}`}
                          >
                            <Save className="w-3 h-3 mr-1" />
                            {updateItemMutation.isPending ? "..." : "Gravar"}
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </Card>

        <Dialog open={finalizeModalOpen} onOpenChange={setFinalizeModalOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 mb-4">
                <CheckCircle2 className="w-6 h-6 text-emerald-600" />
              </div>
              <DialogTitle className="text-center text-xl">Finalizar Inventário</DialogTitle>
              <DialogDescription className="text-center">
                Ao finalizar, o estoque será ajustado automaticamente. Esta ação não pode ser revertida.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3 py-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-500">Itens Contados</p>
                  <p className="text-lg font-bold text-gray-900">
                    {contagemStats.contados} / {inventario.itens?.length || 0}
                  </p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-500">Divergentes</p>
                  <p className="text-lg font-bold text-orange-600">{contagemStats.divergentes}</p>
                </div>
                <div className="bg-blue-50 rounded-lg p-3">
                  <p className="text-xs text-blue-600 flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" /> Sobras
                  </p>
                  <p className="text-lg font-bold text-blue-700">{contagemStats.sobras}</p>
                </div>
                <div className="bg-red-50 rounded-lg p-3">
                  <p className="text-xs text-red-600 flex items-center gap-1">
                    <TrendingDown className="w-3 h-3" /> Faltas
                  </p>
                  <p className="text-lg font-bold text-red-700">{contagemStats.faltas}</p>
                </div>
              </div>

              <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
                <p className="text-xs text-orange-700">Valor total das divergências</p>
                <p className="text-xl font-bold text-orange-700">{formatCurrency(contagemStats.valor)}</p>
              </div>

              {contagemStats.contados < (inventario.itens?.length || 0) && (
                <div className="flex items-start gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                  <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-amber-800">
                    Ainda há {((inventario.itens?.length || 0) - contagemStats.contados)} item(ns) sem contagem.
                    Os itens não contados serão tratados como <strong>quantidade contada = 0</strong>.
                  </p>
                </div>
              )}
            </div>

            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setFinalizeModalOpen(false)}>
                Cancelar
              </Button>
              <Button
                onClick={handleFinalize}
                disabled={finalizeMutation.isPending}
                className="bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700"
              >
                {finalizeMutation.isPending ? (
                  <LoaderCircle className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Lock className="w-4 h-4 mr-2" />
                )}
                Confirmar Finalização
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  if (view === "detail" && selectedInventario) {
    if (loadingDetail || !inventario) {
      return (
        <div className="flex items-center justify-center h-96">
          <LoaderCircle className="w-8 h-8 animate-spin text-violet-600" />
        </div>
      );
    }

    return (
      <div className="space-y-4 p-4 md:p-6 bg-gradient-to-br from-slate-50 to-slate-100 min-h-screen">
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => { setView("list"); setSelectedInventario(null); }}
          >
            <ArrowLeft className="w-4 h-4 mr-2" /> Voltar
          </Button>
          <div>
            <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <FileText className="w-5 h-5 text-violet-600" />
              {inventario.numero}
            </h1>
            <p className="text-xs text-gray-500 mt-0.5">
              Finalizado em {inventario.data_fim ? formatDate(inventario.data_fim) : "—"}
            </p>
          </div>
          <Badge className="bg-emerald-100 text-emerald-700 border-0 ml-auto">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            Finalizado
          </Badge>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4">
              <p className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold">Total Itens</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{inventario.total_itens}</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4">
              <p className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold">Corretos</p>
              <p className="text-2xl font-bold text-emerald-600 mt-1">{inventario.itens_corretos}</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4">
              <p className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold">Divergentes</p>
              <p className="text-2xl font-bold text-orange-600 mt-1">{inventario.itens_divergentes}</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4">
              <p className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold">Valor Div.</p>
              <p className="text-sm font-bold text-red-600 mt-2">{formatCurrency(Number(inventario.valor_divergencia))}</p>
            </CardContent>
          </Card>
        </div>

        <Card className="border-0 shadow-sm overflow-hidden">
          <CardHeader className="bg-gray-50 border-b py-3">
            <CardTitle className="text-sm font-semibold text-gray-700">
              Detalhes da Contagem
            </CardTitle>
          </CardHeader>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-gray-50">
                <TableRow>
                  <TableHead className="text-xs font-semibold">Produto</TableHead>
                  <TableHead className="text-xs font-semibold">Categoria</TableHead>
                  <TableHead className="text-xs font-semibold text-center">Sistema</TableHead>
                  <TableHead className="text-xs font-semibold text-center">Contado</TableHead>
                  <TableHead className="text-xs font-semibold text-center">Divergência</TableHead>
                  <TableHead className="text-xs font-semibold text-right">Valor Div.</TableHead>
                  <TableHead className="text-xs font-semibold">Observação</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {inventario.itens?.map((item) => (
                  <TableRow key={item.id} className="hover:bg-gray-50">
                    <TableCell className="font-medium text-sm">{item.produto_nome}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs">
                        {item.produto_categoria || "—"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center font-mono text-sm text-gray-500">
                      {item.quantidade_sistema}
                    </TableCell>
                    <TableCell className="text-center font-mono font-bold">
                      {item.quantidade_contada}
                    </TableCell>
                    <TableCell
                      className={`text-center font-mono font-bold ${
                        item.divergencia === 0
                          ? "text-gray-400"
                          : item.divergencia > 0
                            ? "text-blue-600"
                            : "text-red-600"
                      }`}
                    >
                      {item.divergencia > 0 ? `+${item.divergencia}` : item.divergencia}
                    </TableCell>
                    <TableCell className="text-right font-mono text-sm">
                      {Number(item.valor_divergencia) > 0 ? formatCurrency(Number(item.valor_divergencia)) : "—"}
                    </TableCell>
                    <TableCell className="text-xs text-gray-600">{item.observacao || "—"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      </div>
    );
  }

  const inventarios: Inventario[] = listData?.data || [];

  return (
    <div className="space-y-6 p-4 md:p-6 bg-gradient-to-br from-slate-50 to-slate-100 min-h-screen">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent flex items-center gap-2">
            <Boxes className="w-7 h-7 text-violet-600" />
            Gestão de Inventário
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Realize contagens físicas e ajuste o estoque automaticamente
          </p>
        </div>
        <Button
          onClick={() => setCreateModalOpen(true)}
          className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white shadow-lg shadow-violet-200"
        >
          <Plus className="w-4 h-4 mr-2" />
          Novo Inventário
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-0 shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase">Total</p>
                <p className="text-2xl font-bold text-violet-700 mt-1">{listData?.total || 0}</p>
              </div>
              <div className="p-3 bg-violet-100 rounded-xl">
                <History className="w-6 h-6 text-violet-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase">Em Contagem</p>
                <p className="text-2xl font-bold text-blue-700 mt-1">
                  {inventarios.filter((i) => i.status === "EM_CONTAGEM").length}
                </p>
              </div>
              <div className="p-3 bg-blue-100 rounded-xl">
                <ClipboardList className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase">Finalizados</p>
                <p className="text-2xl font-bold text-emerald-700 mt-1">
                  {inventarios.filter((i) => i.status === "FINALIZADO").length}
                </p>
              </div>
              <div className="p-3 bg-emerald-100 rounded-xl">
                <CheckCircle2 className="w-6 h-6 text-emerald-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase">Valor Perdas</p>
                <p className="text-sm font-bold text-red-700 mt-2">
                  {formatCurrency(
                    inventarios
                      .filter((i) => i.status === "FINALIZADO")
                      .reduce((acc, i) => acc + Number(i.valor_divergencia), 0)
                  )}
                </p>
              </div>
              <div className="p-3 bg-red-100 rounded-xl">
                <DollarSign className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Pesquisar por número ou responsável..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos os status</SelectItem>
                <SelectItem value="EM_CONTAGEM">Em contagem</SelectItem>
                <SelectItem value="FINALIZADO">Finalizados</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-gray-50">
              <TableRow>
                <TableHead className="text-xs font-semibold">Número</TableHead>
                <TableHead className="text-xs font-semibold">Responsável</TableHead>
                <TableHead className="text-xs font-semibold">Início</TableHead>
                <TableHead className="text-xs font-semibold">Fim</TableHead>
                <TableHead className="text-xs font-semibold text-center">Itens</TableHead>
                <TableHead className="text-xs font-semibold text-center">Status</TableHead>
                <TableHead className="text-xs font-semibold text-right">Valor Div.</TableHead>
                <TableHead className="text-xs font-semibold text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loadingList ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-12">
                    <LoaderCircle className="w-6 h-6 animate-spin text-violet-600 mx-auto" />
                  </TableCell>
                </TableRow>
              ) : inventarios.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-12 text-gray-500">
                    <div className="flex flex-col items-center gap-2">
                      <Boxes className="w-10 h-10 text-gray-300" />
                      <p className="font-medium">Nenhum inventário registado</p>
                      <p className="text-xs">Clique em "Novo Inventário" para começar</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                inventarios
                  .filter((inv) => {
                    if (!searchTerm) return true;
                    const t = searchTerm.toLowerCase();
                    return (
                      inv.numero.toLowerCase().includes(t) ||
                      inv.responsavel_nome.toLowerCase().includes(t)
                    );
                  })
                  .map((inv) => (
                    <TableRow key={inv.id} className="hover:bg-gray-50">
                      <TableCell className="font-mono font-medium text-sm">{inv.numero}</TableCell>
                      <TableCell className="text-sm">{inv.responsavel_nome}</TableCell>
                      <TableCell className="text-xs text-gray-500">
                        {formatDate(inv.data_inicio)}
                      </TableCell>
                      <TableCell className="text-xs text-gray-500">
                        {inv.data_fim ? formatDate(inv.data_fim) : "—"}
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="outline" className="text-xs font-mono">
                          {inv.total_itens}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        {inv.status === "FINALIZADO" ? (
                          <Badge className="bg-emerald-100 text-emerald-700 border-0">
                            <CheckCircle2 className="w-3 h-3 mr-1" />
                            Finalizado
                          </Badge>
                        ) : inv.status === "EM_CONTAGEM" ? (
                          <Badge className="bg-blue-100 text-blue-700 border-0">
                            <ClipboardList className="w-3 h-3 mr-1" />
                            Em contagem
                          </Badge>
                        ) : (
                          <Badge variant="outline">{inv.status}</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right font-mono text-sm">
                        {Number(inv.valor_divergencia) > 0 ? (
                          <span className="text-red-600 font-semibold">
                            {formatCurrency(Number(inv.valor_divergencia))}
                          </span>
                        ) : (
                          <span className="text-gray-400">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          {inv.status === "FINALIZADO" ? (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setSelectedInventario(inv.id);
                                setView("detail");
                              }}
                              className="h-8"
                            >
                              <Eye className="w-3 h-3 mr-1" />
                              Ver
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              onClick={() => {
                                setSelectedInventario(inv.id);
                                resetCountState();
                                setView("counting");
                              }}
                              className="h-8 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700"
                            >
                              <ClipboardList className="w-3 h-3 mr-1" />
                              Continuar
                            </Button>
                          )}
                          {inv.status !== "FINALIZADO" && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => {
                                setDeleteId(inv.id);
                                setDeleteModalOpen(true);
                              }}
                              className="h-8 w-8 p-0 text-red-500 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      <Dialog open={createModalOpen} onOpenChange={setCreateModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-violet-100 mb-4">
              <Plus className="w-6 h-6 text-violet-600" />
            </div>
            <DialogTitle className="text-center text-xl">Novo Inventário</DialogTitle>
            <DialogDescription className="text-center">
              Inicie uma contagem física. Todos os produtos serão adicionados à lista.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Categoria (opcional)</label>
              <Select value={newCategoria} onValueChange={setNewCategoria}>
                <SelectTrigger>
                  <SelectValue placeholder="Todas as categorias" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todas">Todas as categorias</SelectItem>
                  {categorias.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-gray-500">
                Filtre a contagem por uma categoria específica
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Observações (opcional)</label>
              <Input
                value={newObservacoes}
                onChange={(e) => setNewObservacoes(e.target.value)}
                placeholder="Ex: Contagem mensal de Setembro"
              />
            </div>
          </div>

          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setCreateModalOpen(false)}>
              Cancelar
            </Button>
            <Button
              onClick={handleCreate}
              disabled={createMutation.isPending}
              className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700"
            >
              {createMutation.isPending ? (
                <LoaderCircle className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Plus className="w-4 h-4 mr-2" />
              )}
              Criar Inventário
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteModalOpen} onOpenChange={setDeleteModalOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 mb-4">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
            <DialogTitle className="text-center text-xl">Excluir Inventário</DialogTitle>
            <DialogDescription className="text-center">
              Tem certeza que deseja excluir este inventário? Esta ação não pode ser revertida.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-2 justify-end pt-4">
            <Button variant="outline" onClick={() => setDeleteModalOpen(false)}>
              Cancelar
            </Button>
            <Button
              onClick={() => deleteId && deleteMutation.mutate(deleteId)}
              disabled={deleteMutation.isPending}
              className="bg-red-600 hover:bg-red-700"
            >
              {deleteMutation.isPending ? (
                <LoaderCircle className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Trash2 className="w-4 h-4 mr-2" />
              )}
              Excluir
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default InventarioPage;