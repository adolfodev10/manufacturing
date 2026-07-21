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
import {
  Package,
  PlusCircle,
  Save,
  X,
  LoaderCircle,
  FlaskConical,
  AlertCircle,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { api } from "@/modules/services/api/axios";

export const MateriasPrimas = () => {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    nome: "",
    descricao: "",
    unidade: "KG",
    categoria: "INGREDIENTE",
    quantidade_atual: 0,
    quantidade_minima: 10,
    preco_medio: 0,
  });

  const { data: materias, isLoading } = useQuery({
    queryKey: ["materias-primas"],
    queryFn: async () => {
      const response = await api.get("/materias-primas/getAll");
      return response.data?.materias || [];
    },
  });

  const handleSubmit = async () => {
    if (!formData.nome) {
      toast.error("Informe o nome da matéria-prima!");
      return;
    }

    setIsSubmitting(true);
    try {
      await api.post("/materias-primas/create", formData);
      toast.success("Matéria-prima cadastrada!");
      queryClient.invalidateQueries({ queryKey: ["materias-primas"] });
      setFormData({
        nome: "",
        descricao: "",
        unidade: "KG",
        categoria: "INGREDIENTE",
        quantidade_atual: 0,
        quantidade_minima: 10,
        preco_medio: 0,
      });
      setShowForm(false);
    } catch (error: any) {
      toast.error(error?.response?.data?.error || "Erro ao cadastrar!");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStockStatus = (atual: number, minimo: number) => {
    if (atual === 0) return { label: "Esgotado", className: "bg-red-100 text-red-700" };
    if (atual <= minimo) return { label: "Baixo", className: "bg-orange-100 text-orange-700" };
    return { label: "Normal", className: "bg-green-100 text-green-700" };
  };

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Matérias-Primas</h1>
          <p className="text-sm text-gray-600">Gerencie os insumos da produção</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)} className="bg-amber-600 hover:bg-amber-700">
          <PlusCircle className="w-4 h-4 mr-2" />
          Nova Matéria-Prima
        </Button>
      </div>

      {/* Formulário */}
      {showForm && (
        <Card className="border-2 border-amber-200">
          <CardHeader className="bg-amber-50">
            <CardTitle className="flex items-center gap-2">
              <FlaskConical className="w-5 h-5 text-amber-600" />
              Cadastrar Matéria-Prima
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Nome *</Label>
                <Input
                  placeholder="Ex: Açúcar"
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Descrição</Label>
                <Input
                  placeholder="Ex: Açúcar refinado"
                  value={formData.descricao}
                  onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Unidade</Label>
                <Select
                  value={formData.unidade}
                  onValueChange={(v) => setFormData({ ...formData, unidade: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="KG">Quilograma (KG)</SelectItem>
                    <SelectItem value="G">Grama (G)</SelectItem>
                    <SelectItem value="L">Litro (L)</SelectItem>
                    <SelectItem value="ML">Mililitro (ML)</SelectItem>
                    <SelectItem value="UN">Unidade (UN)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Categoria</Label>
                <Select
                  value={formData.categoria}
                  onValueChange={(v) => setFormData({ ...formData, categoria: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="INGREDIENTE">Ingrediente</SelectItem>
                    <SelectItem value="EMBALAGEM">Embalagem</SelectItem>
                    <SelectItem value="OUTRO">Outro</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Quantidade Atual</Label>
                <Input
                  type="number"
                  value={formData.quantidade_atual}
                  onChange={(e) =>
                    setFormData({ ...formData, quantidade_atual: Number(e.target.value) })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Estoque Mínimo</Label>
                <Input
                  type="number"
                  value={formData.quantidade_minima}
                  onChange={(e) =>
                    setFormData({ ...formData, quantidade_minima: Number(e.target.value) })
                  }
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowForm(false)}>
                <X className="w-4 h-4 mr-2" /> Cancelar
              </Button>
              <Button onClick={handleSubmit} disabled={isSubmitting} className="bg-amber-600 hover:bg-amber-700">
                {isSubmitting ? (
                  <LoaderCircle className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Save className="w-4 h-4 mr-2" />
                )}
                Salvar
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tabela */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="w-5 h-5" />
            Matérias-Primas Cadastradas
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <LoaderCircle className="h-8 w-8 animate-spin" />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Categoria</TableHead>
                  <TableHead>Estoque</TableHead>
                  <TableHead>Unidade</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {materias?.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-gray-500">
                      <AlertCircle className="w-10 h-10 mx-auto mb-2 opacity-30" />
                      Nenhuma matéria-prima cadastrada
                    </TableCell>
                  </TableRow>
                ) : (
                  materias?.map((m: any) => {
                    const status = getStockStatus(m.quantidade_atual, m.quantidade_minima);
                    return (
                      <TableRow key={m.id}>
                        <TableCell className="font-medium">{m.nome}</TableCell>
                        <TableCell>{m.categoria}</TableCell>
                        <TableCell>{m.quantidade_atual} {m.unidade}</TableCell>
                        <TableCell>{m.unidade}</TableCell>
                        <TableCell>
                          <Badge className={status.className}>{status.label}</Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default MateriasPrimas;