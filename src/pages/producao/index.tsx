import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  Factory,
  Beaker,
  PlusCircle,
  Clock,
  User,
  Package,
  FlaskConical,
  LoaderCircle,
  Save,
  X,
  MinusCircle,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { api } from "@/modules/services/api/axios";
import { useAuthStore } from "@/modules/services/store/auth-store";

export const Producao = () => {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Estado do formulário
  const [formData, setFormData] = useState({
    produto_id: "",
    quantidade_litros: 0,
    responsavel_id: user?.id_user || "",
    observacoes: "",
    materias_primas: [] as { materia_prima_id: string; quantidade: number; unidade: string }[],
  });

  const { data: producoes, isLoading } = useQuery({
    queryKey: ["producoes"],
    queryFn: async () => {
      const response = await api.get("/producao/getAll");
      return response.data?.producoes || [];
    },
  });

  const { data: products } = useQuery({
    queryKey: ["products"],
    queryFn: async () => {
      const response = await api.get("/product/getAll");
      return response.data?.products || response || [];
    },
  });

  const { data: materiasPrimas } = useQuery({
    queryKey: ["materias-primas"],
    queryFn: async () => {
      const response = await api.get("/materias-primas/getAll");
      return response.data?.materias || [];
    },
  });

  const totalLitrosHoje = producoes
    ?.filter((p: any) => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const prodDate = new Date(p.data_producao);
      prodDate.setHours(0, 0, 0, 0);
      return prodDate.getTime() === today.getTime();
    })
    .reduce((sum: number, p: any) => sum + (p.quantidade || 0), 0);

  const handleAddMateriaPrima = () => {
    setFormData({
      ...formData,
      materias_primas: [
        ...formData.materias_primas,
        { materia_prima_id: "", quantidade: 0, unidade: "KG" },
      ],
    });
  };

  const handleRemoveMateriaPrima = (index: number) => {
    const newMaterias = formData.materias_primas.filter((_, i) => i !== index);
    setFormData({ ...formData, materias_primas: newMaterias });
  };

  const handleMateriaPrimaChange = (index: number, field: string, value: any) => {
    const newMaterias = [...formData.materias_primas];
    newMaterias[index] = { ...newMaterias[index], [field]: value };
    setFormData({ ...formData, materias_primas: newMaterias });
  };

  const handleSubmit = async () => {
    // Validações
    if (!formData.produto_id) {
      toast.error("Selecione um produto!");
      return;
    }
    if (!formData.quantidade_litros || formData.quantidade_litros <= 0) {
      toast.error("Informe a quantidade em litros!");
      return;
    }
    if (formData.materias_primas.length === 0) {
      toast.error("Adicione pelo menos uma matéria-prima!");
      return;
    }

    setIsSubmitting(true);
    try {
      await api.post("/producao/create", {
        produto_id: formData.produto_id,
        quantidade_litros: formData.quantidade_litros,
        responsavel_id: user?.id_user || formData.responsavel_id,
        observacoes: formData.observacoes,
        materias_primas: formData.materias_primas.map(mp => ({
          materia_prima_id: mp.materia_prima_id,
          quantidade: mp.quantidade,
          unidade: mp.unidade,
        })),
      });

      toast.success("Produção registrada com sucesso!");
      queryClient.invalidateQueries({ queryKey: ["producoes"] });
      queryClient.invalidateQueries({ queryKey: ["materias-primas"] });
      
      // Resetar formulário
      setFormData({
        produto_id: "",
        quantidade_litros: 0,
        responsavel_id: user?.id_user || "",
        observacoes: "",
        materias_primas: [],
      });
      setShowForm(false);
    } catch (error: any) {
      toast.error(error?.response?.data?.error || "Erro ao registrar produção!");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Processar produtos (pode vir como array direto ou dentro de data)
  const produtosList = Array.isArray(products) ? products : products?.data || [];

  return (
    <div className="space-y-6 p-4 md:p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
            Produção
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Registo e controle de produção de bebidas
          </p>
        </div>
        <Button
          onClick={() => setShowForm(!showForm)}
          className="bg-gradient-to-r from-blue-600 to-cyan-600"
        >
          <PlusCircle className="w-4 h-4 mr-2" />
          {showForm ? "Cancelar" : "Nova Produção"}
        </Button>
      </div>

      {/* Formulário de Nova Produção */}
      {showForm && (
        <Card className="border-2 border-blue-200 shadow-lg">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white">
            <CardTitle className="flex items-center gap-2">
              <Beaker className="w-5 h-5" />
              Registrar Nova Produção
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 md:p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Produto */}
              <div className="space-y-2">
                <Label>Produto *</Label>
                <Select
                  value={formData.produto_id}
                  onValueChange={(value) => setFormData({ ...formData, produto_id: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o produto" />
                  </SelectTrigger>
                  <SelectContent>
                    {produtosList?.map((p: any) => (
                      <SelectItem key={p.id_product} value={p.id_product}>
                        {p.name_product}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Quantidade */}
              <div className="space-y-2">
                <Label>Quantidade (Litros) *</Label>
                <Input
                  type="number"
                  min="1"
                  step="0.1"
                  placeholder="Ex: 50"
                  value={formData.quantidade_litros || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, quantidade_litros: Number(e.target.value) })
                  }
                />
              </div>
            </div>

            {/* Observações */}
            <div className="space-y-2">
              <Label>Observações</Label>
              <Input
                placeholder="Ex: Lote especial para evento..."
                value={formData.observacoes}
                onChange={(e) => setFormData({ ...formData, observacoes: e.target.value })}
              />
            </div>

            {/* Matérias-Primas */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Matérias-Primas Utilizadas *</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddMateriaPrima}
                  className="text-blue-600 border-blue-200"
                >
                  <PlusCircle className="w-3 h-3 mr-1" />
                  Adicionar
                </Button>
              </div>

              {formData.materias_primas.length === 0 ? (
                <div className="text-center py-4 text-gray-400 border-2 border-dashed rounded-lg">
                  <Package className="w-8 h-8 mx-auto mb-2" />
                  <p className="text-sm">Nenhuma matéria-prima adicionada</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {formData.materias_primas.map((mp, index) => (
                    <div key={index} className="flex items-end gap-2 p-3 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <Label className="text-xs">Matéria-Prima</Label>
                        <Select
                          value={mp.materia_prima_id}
                          onValueChange={(value) =>
                            handleMateriaPrimaChange(index, "materia_prima_id", value)
                          }
                        >
                          <SelectTrigger className="h-9">
                            <SelectValue placeholder="Selecione" />
                          </SelectTrigger>
                          <SelectContent>
                            {materiasPrimas?.map((m: any) => (
                              <SelectItem key={m.id} value={m.id}>
                                {m.nome} ({m.unidade})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="w-24">
                        <Label className="text-xs">Quantidade</Label>
                        <Input
                          type="number"
                          min="0.1"
                          step="0.1"
                          placeholder="0"
                          value={mp.quantidade || ""}
                          onChange={(e) =>
                            handleMateriaPrimaChange(index, "quantidade", Number(e.target.value))
                          }
                          className="h-9"
                        />
                      </div>
                      <div className="w-20">
                        <Label className="text-xs">Un.</Label>
                        <Select
                          value={mp.unidade}
                          onValueChange={(value) =>
                            handleMateriaPrimaChange(index, "unidade", value)
                          }
                        >
                          <SelectTrigger className="h-9">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="KG">KG</SelectItem>
                            <SelectItem value="G">G</SelectItem>
                            <SelectItem value="L">L</SelectItem>
                            <SelectItem value="ML">ML</SelectItem>
                            <SelectItem value="UN">UN</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveMateriaPrima(index)}
                        className="text-red-500 hover:text-red-700 h-9 w-9 p-0"
                      >
                        <MinusCircle className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Botões */}
            <div className="flex justify-end gap-2 pt-4 border-t">
              <Button variant="outline" onClick={() => setShowForm(false)}>
                <X className="w-4 h-4 mr-2" />
                Cancelar
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="bg-gradient-to-r from-blue-600 to-cyan-600"
              >
                {isSubmitting ? (
                  <LoaderCircle className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Save className="w-4 h-4 mr-2" />
                )}
                {isSubmitting ? "Salvando..." : "Registrar Produção"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Cards de Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-0 shadow-sm bg-gradient-to-br from-blue-50 to-cyan-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Produções Hoje</p>
                <p className="text-2xl font-bold text-blue-700">
                  {totalLitrosHoje?.toLocaleString()} L
                </p>
              </div>
              <Factory className="w-8 h-8 text-blue-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-gradient-to-br from-violet-50 to-purple-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Total de Lotes</p>
                <p className="text-2xl font-bold text-violet-700">
                  {producoes?.length || 0}
                </p>
              </div>
              <Beaker className="w-8 h-8 text-violet-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-gradient-to-br from-green-50 to-emerald-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Matérias-Primas</p>
                <p className="text-2xl font-bold text-green-700">
                  {materiasPrimas?.length || 0}
                </p>
              </div>
              <Package className="w-8 h-8 text-green-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabela de Produções */}
      <Card className="border-0 shadow-lg overflow-hidden">
        <CardHeader className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white">
          <CardTitle className="flex items-center gap-2">
            <FlaskConical className="w-5 h-5" />
            Histórico de Produções
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <LoaderCircle className="h-8 w-8 animate-spin text-blue-600" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-gray-50">
                  <TableRow>
                    <TableHead className="text-xs">Data</TableHead>
                    <TableHead className="text-xs">Produto</TableHead>
                    <TableHead className="text-xs">Quantidade</TableHead>
                    <TableHead className="text-xs">Responsável</TableHead>
                    <TableHead className="text-xs">Matérias-Primas</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {producoes?.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-12 text-gray-500">
                        <Factory className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                        <p>Nenhuma produção registada</p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    producoes?.map((prod: any) => (
                      <TableRow key={prod.id} className="hover:bg-gray-50">
                        <TableCell className="text-sm">
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-gray-400" />
                            {format(new Date(prod.data_producao), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                          </div>
                        </TableCell>
                        <TableCell className="font-medium text-sm">
                          {prod.produto?.name_product || "N/A"}
                        </TableCell>
                        <TableCell>
                          <Badge className="bg-blue-100 text-blue-700 border-0">
                            {prod.quantidade} L
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm">
                          <div className="flex items-center gap-2">
                            <User className="w-3 h-3 text-gray-400" />
                            {prod.responsavel?.name || "Sistema"}
                          </div>
                        </TableCell>
                        <TableCell className="text-sm">
                          {prod.materiais?.length || 0} itens
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Producao;