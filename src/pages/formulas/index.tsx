import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import {
  FlaskConical,
  PlusCircle,
  Save,
  X,
  LoaderCircle,
  Beaker,
  Trash2,
  ChefHat,
  Clock,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { api } from "@/modules/services/api/axios";

export const Formulas = () => {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    nome: "",
    produto_id: "",
    descricao: "",
    rendimento: 0,
    tempo_producao: 0,
    instrucoes: "",
    ingredientes: [] as {
      materia_prima_id: string;
      quantidade: number;
      unidade: string;
      percentual: number;
      etapa: string;
    }[],
  });

  const { data: formulas, isLoading } = useQuery({
    queryKey: ["formulas"],
    queryFn: async () => {
      const response = await api.get("/formulas/getAll");
      return response.data?.formulas || [];
    },
  });

  const { data: products } = useQuery({
    queryKey: ["products"],
    queryFn: async () => {
      const response = await api.get("/product/getAll");
      return Array.isArray(response) ? response : response?.data || [];
    },
  });

  const { data: materiasPrimas } = useQuery({
    queryKey: ["materias-primas"],
    queryFn: async () => {
      const response = await api.get("/materias-primas/getAll");
      return response.data?.materias || [];
    },
  });

  const handleAddIngrediente = () => {
    setFormData({
      ...formData,
      ingredientes: [
        ...formData.ingredientes,
        { materia_prima_id: "", quantidade: 0, unidade: "KG", percentual: 0, etapa: "Mistura" },
      ],
    });
  };

  const handleRemoveIngrediente = (index: number) => {
    setFormData({
      ...formData,
      ingredientes: formData.ingredientes.filter((_, i) => i !== index),
    });
  };

  const handleIngredienteChange = (index: number, field: string, value: any) => {
    const newIngredientes = [...formData.ingredientes];
    newIngredientes[index] = { ...newIngredientes[index], [field]: value };
    setFormData({ ...formData, ingredientes: newIngredientes });
  };

  const handleSubmit = async () => {
    if (!formData.nome) {
      toast.error("Informe o nome da fórmula!");
      return;
    }
    if (!formData.produto_id) {
      toast.error("Selecione o produto final!");
      return;
    }
    if (!formData.rendimento || formData.rendimento <= 0) {
      toast.error("Informe o rendimento em litros!");
      return;
    }
    if (formData.ingredientes.length === 0) {
      toast.error("Adicione pelo menos um ingrediente!");
      return;
    }

    setIsSubmitting(true);
    try {
      await api.post("/formulas/create", formData);
      toast.success("Fórmula cadastrada com sucesso!");
      queryClient.invalidateQueries({ queryKey: ["formulas"] });
      setFormData({
        nome: "",
        produto_id: "",
        descricao: "",
        rendimento: 0,
        tempo_producao: 0,
        instrucoes: "",
        ingredientes: [],
      });
      setShowForm(false);
    } catch (error: any) {
      toast.error(error?.response?.data?.error || "Erro ao cadastrar fórmula!");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Tem certeza que deseja excluir esta fórmula?")) return;
    try {
      await api.delete(`/formulas/delete/${id}`);
      toast.success("Fórmula excluída!");
      queryClient.invalidateQueries({ queryKey: ["formulas"] });
    } catch (error: any) {
      toast.error("Erro ao excluir fórmula!");
    }
  };

  const produtosList = Array.isArray(products) ? products : [];

  return (
    <div className="space-y-6 p-4 md:p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
            Fórmulas & Receitas
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Cadastre as receitas das suas bebidas
          </p>
        </div>
        <Button onClick={() => setShowForm(!showForm)} className="bg-emerald-600 hover:bg-emerald-700">
          <PlusCircle className="w-4 h-4 mr-2" />
          Nova Fórmula
        </Button>
      </div>

      {/* Formulário */}
      {showForm && (
        <Card className="border-2 border-emerald-200 shadow-lg">
          <CardHeader className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white">
            <CardTitle className="flex items-center gap-2">
              <ChefHat className="w-5 h-5" />
              Criar Nova Fórmula
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Nome da Fórmula *</Label>
                <Input
                  placeholder="Ex: Sumo de Múcua Tradicional"
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Produto Final *</Label>
                <Select
                  value={formData.produto_id}
                  onValueChange={(v) => setFormData({ ...formData, produto_id: v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o produto" />
                  </SelectTrigger>
                  <SelectContent>
                    {produtosList.map((p: any) => (
                      <SelectItem key={p.id_product} value={p.id_product}>
                        {p.name_product}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Rendimento (Litros) *</Label>
                <Input
                  type="number"
                  min="1"
                  placeholder="Ex: 100"
                  value={formData.rendimento || ""}
                  onChange={(e) => setFormData({ ...formData, rendimento: Number(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label>Tempo de Produção (minutos)</Label>
                <Input
                  type="number"
                  min="1"
                  placeholder="Ex: 60"
                  value={formData.tempo_producao || ""}
                  onChange={(e) => setFormData({ ...formData, tempo_producao: Number(e.target.value) })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Descrição</Label>
              <Textarea
                placeholder="Descreva a fórmula..."
                value={formData.descricao}
                onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label>Instruções de Preparo</Label>
              <Textarea
                placeholder="1. Misturar ingredientes...&#10;2. Aquecer até...&#10;3. Envasar..."
                value={formData.instrucoes}
                onChange={(e) => setFormData({ ...formData, instrucoes: e.target.value })}
                rows={4}
              />
            </div>

            {/* Ingredientes */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-lg font-semibold">Ingredientes *</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddIngrediente}
                  className="text-emerald-600 border-emerald-200"
                >
                  <PlusCircle className="w-3 h-3 mr-1" />
                  Adicionar Ingrediente
                </Button>
              </div>

              {formData.ingredientes.length === 0 ? (
                <div className="text-center py-6 text-gray-400 border-2 border-dashed rounded-lg">
                  <FlaskConical className="w-10 h-10 mx-auto mb-2" />
                  <p className="text-sm">Nenhum ingrediente adicionado</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {formData.ingredientes.map((ing, index) => (
                    <div key={index} className="grid grid-cols-12 gap-2 p-3 bg-gray-50 rounded-lg items-end">
                      <div className="col-span-3">
                        <Label className="text-xs">Matéria-Prima</Label>
                        <Select
                          value={ing.materia_prima_id}
                          onValueChange={(v) => handleIngredienteChange(index, "materia_prima_id", v)}
                        >
                          <SelectTrigger className="h-9">
                            <SelectValue placeholder="Selecione" />
                          </SelectTrigger>
                          <SelectContent>
                            {materiasPrimas?.map((m: any) => (
                              <SelectItem key={m.id} value={m.id}>
                                {m.nome}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="col-span-2">
                        <Label className="text-xs">Quantidade</Label>
                        <Input
                          type="number"
                          min="0.1"
                          step="0.1"
                          value={ing.quantidade || ""}
                          onChange={(e) => handleIngredienteChange(index, "quantidade", Number(e.target.value))}
                          className="h-9"
                        />
                      </div>
                      <div className="col-span-2">
                        <Label className="text-xs">Unidade</Label>
                        <Select
                          value={ing.unidade}
                          onValueChange={(v) => handleIngredienteChange(index, "unidade", v)}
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
                      <div className="col-span-2">
                        <Label className="text-xs">Etapa</Label>
                        <Select
                          value={ing.etapa}
                          onValueChange={(v) => handleIngredienteChange(index, "etapa", v)}
                        >
                          <SelectTrigger className="h-9">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Mistura">Mistura</SelectItem>
                            <SelectItem value="Aquecimento">Aquecimento</SelectItem>
                            <SelectItem value="Filtragem">Filtragem</SelectItem>
                            <SelectItem value="Gaseificação">Gaseificação</SelectItem>
                            <SelectItem value="Envase">Envase</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="col-span-2">
                        <Label className="text-xs">% na Fórmula</Label>
                        <Input
                          type="number"
                          min="0"
                          max="100"
                          value={ing.percentual || ""}
                          onChange={(e) => handleIngredienteChange(index, "percentual", Number(e.target.value))}
                          className="h-9"
                        />
                      </div>
                      <div className="col-span-1 flex justify-center">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveIngrediente(index)}
                          className="text-red-500 h-9 w-9 p-0"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t">
              <Button variant="outline" onClick={() => setShowForm(false)}>
                <X className="w-4 h-4 mr-2" /> Cancelar
              </Button>
              <Button onClick={handleSubmit} disabled={isSubmitting} className="bg-emerald-600 hover:bg-emerald-700">
                {isSubmitting ? (
                  <LoaderCircle className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Save className="w-4 h-4 mr-2" />
                )}
                Salvar Fórmula
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Lista de Fórmulas */}
      <Card className="border-0 shadow-lg overflow-hidden">
        <CardHeader className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white">
          <CardTitle className="flex items-center gap-2">
            <Beaker className="w-5 h-5" />
            Fórmulas Cadastradas
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex justify-center py-12">
              <LoaderCircle className="h-8 w-8 animate-spin text-emerald-600" />
            </div>
          ) : formulas?.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <ChefHat className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-lg font-medium">Nenhuma fórmula cadastrada</p>
              <p className="text-sm">Comece criando sua primeira receita!</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-gray-50">
                  <TableRow>
                    <TableHead>Fórmula</TableHead>
                    <TableHead>Produto Final</TableHead>
                    <TableHead>Rendimento</TableHead>
                    <TableHead>Tempo</TableHead>
                    <TableHead>Ingredientes</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {formulas.map((f: any) => (
                    <TableRow key={f.id} className="hover:bg-gray-50">
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <ChefHat className="w-4 h-4 text-emerald-500" />
                          {f.nome}
                        </div>
                      </TableCell>
                      <TableCell>{f.produto?.name_product || "N/A"}</TableCell>
                      <TableCell>
                        <Badge className="bg-blue-100 text-blue-700 border-0">
                          {f.rendimento} L
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {f.tempo_producao ? (
                          <div className="flex items-center gap-1 text-sm">
                            <Clock className="w-3 h-3" />
                            {f.tempo_producao} min
                          </div>
                        ) : (
                          "-"
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {f.itens?.length || 0} ingredientes
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(f.id)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Formulas;