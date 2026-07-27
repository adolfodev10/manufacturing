import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuthStore } from "@/modules/services/store/auth-store";
import {
  Banknote,
  Lock,
  Unlock,
  Check,
  Search,
  User,
  DollarSign,
  CreditCard,
  LoaderCircle,
  AlertTriangle,
  Eye,
  FileText,
  TrendingUp,
  Wallet,
  Clock,
  Coins,
} from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { format } from "date-fns";
import { pt } from "date-fns/locale";

// ==================== INTERFACES ====================
interface CaixaData {
  id?: string;
  aberto: boolean;
  valorInicial: number;
  dataAbertura: string;
  dataFechamento?: string;
  operador: string;
  resumoFinal?: {
    valorInicial: number;
    totalVendas: number;
    totalCache: number;
    totalTPA: number;
    totalFaturas: number;
    saldoFinal: number;
  };
}

interface FaturaData {
  numero: string;
  dataEmissao: string;
  cliente: { nome: string };
  totais: { totalPagar: number };
  formaPagamento: string;
  operador: string;
  status: string;
}

// ==================== UTILITÁRIOS ====================
const formatCurrency = (value: number): string => {
  return value?.toLocaleString("pt-PT", {
    style: "currency",
    currency: "AOA",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

const formatDate = (date: string): string => {
  return format(new Date(date), "dd/MM/yyyy - HH:mm", { locale: pt });
};

// ==================== COMPONENTE OPERADOR ====================
const CaixaOperador = ({
  operadorNome,
  operadorId,
}: {
  operadorNome: string;
  operadorId: string;
}) => {
  const [caixaAberto, setCaixaAberto] = useState(false);
  const [showAbrirModal, setShowAbrirModal] = useState(false);
  const [showFecharModal, setShowFecharModal] = useState(false);
  const [valorInicial, setValorInicial] = useState("");
  const [resumoCaixa, setResumoCaixa] = useState({
    valorInicial: 0,
    totalVendas: 0,
    totalCache: 0,
    totalTPA: 0,
    totalFaturas: 0,
    saldoFinal: 0,
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    verificarStatusCaixa();
  }, []);

  /*
   * Não quero começar usar localStorage!
   * Os dados do caixa devem ser guardados
   * em outro local que não seja localStorage
   */

  const getCaixaKey = () => {
    const dataHoje = new Date().toLocaleDateString("pt-PT");
    return `caixa-${operadorId}-${dataHoje}`;
  };

  const verificarStatusCaixa = () => {
    const caixaData = localStorage.getItem(getCaixaKey());
    if (caixaData) {
      const caixa = JSON.parse(caixaData);
      setCaixaAberto(caixa.aberto === true);
    } else {
      setCaixaAberto(false);
    }
  };

  const handleAbrirCaixa = () => {
    const valor = parseFloat(valorInicial);
    // if (!valor || valor <= 0) {
    //   toast.error("Informe um valor inicial válido!");
    //   return;
    // }

    setIsLoading(true);
    setTimeout(() => {
      const caixaData: CaixaData = {
        aberto: true,
        valorInicial: valor,
        dataAbertura: new Date().toISOString(),
        operador: operadorNome,
      };

      localStorage.setItem(getCaixaKey(), JSON.stringify(caixaData));
      setCaixaAberto(true);
      setShowAbrirModal(false);
      setValorInicial("");
      setIsLoading(false);
      toast.success("Caixa aberto com sucesso!");
    }, 800);
  };

  const prepararFechamento = () => {
    const caixaData = JSON.parse(localStorage.getItem(getCaixaKey()) || "{}");
    const savedInvoices = JSON.parse(localStorage.getItem("invoices") || "[]");
    const minhasFaturas = savedInvoices.filter(
      (f: FaturaData) => f.operador === operadorNome,
    );

    const totalVendas = minhasFaturas.reduce(
      (sum: number, f: FaturaData) => sum + f.totais.totalPagar,
      0,
    );

    let totalCache = 0;
    let totalTPA = 0;

    minhasFaturas.forEach((f: FaturaData) => {
      if (f.formaPagamento === "Numerário") {
        totalCache += f.totais.totalPagar;
      } else if (f.formaPagamento === "TPA") {
        totalTPA += f.totais.totalPagar;
      } else if (f.formaPagamento.includes("+")) {
        const matchCache = f.formaPagamento.match(/Numerário:\s*([\d.,]+)/);
        const matchTPA = f.formaPagamento.match(/TPA:\s*([\d.,]+)/);
        if (matchCache)
          totalCache += parseFloat(
            matchCache[1].replace(/\./g, "").replace(/,/g, "."),
          );
        if (matchTPA)
          totalTPA += parseFloat(
            matchTPA[1].replace(/\./g, "").replace(/,/g, "."),
          );
      }
    });

    setResumoCaixa({
      valorInicial: caixaData.valorInicial || 0,
      totalVendas,
      totalCache,
      totalTPA,
      totalFaturas: minhasFaturas.length,
      saldoFinal: (caixaData.valorInicial || 0) + totalVendas,
    });
    setShowFecharModal(true);
  };

  const handleFecharCaixa = () => {
    const caixaData = JSON.parse(localStorage.getItem(getCaixaKey()) || "{}");
    caixaData.aberto = false;
    caixaData.dataFechamento = new Date().toISOString();
    caixaData.resumoFinal = resumoCaixa;
    localStorage.setItem(getCaixaKey(), JSON.stringify(caixaData));

    setCaixaAberto(false);
    setShowFecharModal(false);
    toast.success("Caixa fechado com sucesso!");
  };

  // Buscar faturas do dia
  const savedInvoices = JSON.parse(localStorage.getItem("invoices") || "[]");
  const faturasHoje = savedInvoices.filter(
    (f: FaturaData) => f.operador === operadorNome,
  );

  return (
    <div className="space-y-6">
      {/* Status do Caixa */}
      <Card
        className={`border-2 ${caixaAberto ? "border-green-300 bg-green-50" : "border-yellow-300 bg-yellow-50"}`}
      >
        <CardContent className="p-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <div
                className={`p-3 rounded-full ${caixaAberto ? "bg-green-200" : "bg-yellow-200"}`}
              >
                {caixaAberto ? (
                  <Unlock className="w-8 h-8 text-green-700" />
                ) : (
                  <Lock className="w-8 h-8 text-yellow-700" />
                )}
              </div>
              <div>
                <h3
                  className={`text-xl font-bold ${caixaAberto ? "text-green-800" : "text-yellow-800"}`}
                >
                  {caixaAberto ? "Caixa Aberto" : "Caixa Fechado"}
                </h3>
                <p className="text-sm text-gray-600 mt-1">
                  {caixaAberto
                    ? "Pronto para realizar vendas"
                    : "Abra o caixa para iniciar o turno"}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              {!caixaAberto ? (
                <Button
                  onClick={() => setShowAbrirModal(true)}
                  className="bg-yellow-600 hover:bg-yellow-700"
                >
                  <Unlock className="w-4 h-4 mr-2" />
                  Abrir Caixa
                </Button>
              ) : (
                <Button
                  onClick={prepararFechamento}
                  variant="outline"
                  className="border-red-300 text-red-600 hover:bg-red-50"
                >
                  <Lock className="w-4 h-4 mr-2" />
                  Fechar Caixa
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Cards de Resumo (apenas quando aberto) */}
      {caixaAberto && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="border-0 shadow-lg bg-gradient-to-r from-blue-500 to-blue-600 text-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-white/80">Total em Vendas</p>
                  <p className="text-2xl font-bold">
                    {formatCurrency(
                      faturasHoje.reduce(
                        (sum: number, f: FaturaData) =>
                          sum + f.totais.totalPagar,
                        0,
                      ),
                    )}
                  </p>
                </div>
                <TrendingUp className="w-8 h-8 text-white/60" />
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-lg bg-gradient-to-r from-green-500 to-green-600 text-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-white/80">💰 Dinheiro</p>
                  <p className="text-2xl font-bold">
                    {formatCurrency(
                      faturasHoje
                        .filter(
                          (f: FaturaData) =>
                            f.formaPagamento.includes("Numerário") &&
                            !f.formaPagamento.includes("+"),
                        )
                        .reduce(
                          (sum: number, f: FaturaData) =>
                            sum + f.totais.totalPagar,
                          0,
                        ),
                    )}
                  </p>
                </div>
                <Banknote className="w-8 h-8 text-white/60" />
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-lg bg-gradient-to-r from-blue-400 to-blue-500 text-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-white/80">💳 TPA</p>
                  <p className="text-2xl font-bold">
                    {formatCurrency(
                      faturasHoje
                        .filter((f: FaturaData) => f.formaPagamento === "TPA")
                        .reduce(
                          (sum: number, f: FaturaData) =>
                            sum + f.totais.totalPagar,
                          0,
                        ),
                    )}
                  </p>
                </div>
                <CreditCard className="w-8 h-8 text-white/60" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Últimas Faturas */}
      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-violet-600" />
            Últimas Faturas do Turno
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-gray-50">
              <TableRow>
                <TableHead className="text-xs">Nº Fatura</TableHead>
                <TableHead className="text-xs">Cliente</TableHead>
                <TableHead className="text-xs">Pagamento</TableHead>
                <TableHead className="text-xs text-right">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {faturasHoje.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="text-center py-8 text-gray-500"
                  >
                    Nenhuma venda realizada hoje
                  </TableCell>
                </TableRow>
              ) : (
                faturasHoje
                  .slice(-5)
                  .reverse()
                  .map((fatura: FaturaData, idx: number) => (
                    <TableRow key={idx}>
                      <TableCell className="font-mono text-sm">
                        {fatura.numero}
                      </TableCell>
                      <TableCell className="text-sm">
                        {fatura.cliente.nome}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">
                          {fatura.formaPagamento.length > 20
                            ? "Misto"
                            : fatura.formaPagamento}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        {formatCurrency(fatura.totais.totalPagar)}
                      </TableCell>
                    </TableRow>
                  ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Modal Abrir Caixa */}
      <Dialog open={showAbrirModal} onOpenChange={setShowAbrirModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-yellow-100 mb-4">
              <Unlock className="w-6 h-6 text-yellow-600" />
            </div>
            <DialogTitle className="text-center text-xl">
              Abrir Caixa
            </DialogTitle>
            <DialogDescription className="text-center">
              Informe o valor inicial do troco para iniciar o turno
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Data de Abertura</label>
              <Input
                value={format(new Date(), "dd/MM/yyyy - HH:mm", { locale: pt })}
                disabled
                className="bg-gray-50"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Operador</label>
              <Input value={operadorNome} disabled className="bg-gray-50" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Valor Inicial (Troco) *
              </label>
              <div className="relative">
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="Ex: 50.000,00"
                  value={valorInicial}
                  onChange={(e) => setValorInicial(e.target.value)}
                  className="pl-10"
                  autoFocus
                  disabled
                />
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-500">
                  AOA
                </span>
              </div>
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setShowAbrirModal(false)}>
              Cancelar
            </Button>
            <Button
              onClick={handleAbrirCaixa}
              disabled={isLoading || !valorInicial}
              className="bg-yellow-600 hover:bg-yellow-700"
            >
              {isLoading ? (
                <LoaderCircle className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Check className="w-4 h-4 mr-2" />
              )}
              Confirmar Abertura
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal Fechar Caixa */}
      <Dialog open={showFecharModal} onOpenChange={setShowFecharModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 mb-4">
              <Lock className="w-6 h-6 text-red-600" />
            </div>
            <DialogTitle className="text-center text-xl">
              Fechar Caixa
            </DialogTitle>
            <DialogDescription className="text-center">
              Confirme o fechamento do caixa. Esta ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="bg-gray-50 rounded-lg p-4 space-y-3">
              <h4 className="font-medium text-gray-700 text-sm">
                Resumo do Turno
              </h4>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Valor Inicial</span>
                <span className="font-medium">
                  {formatCurrency(resumoCaixa.valorInicial)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Total em Vendas</span>
                <span className="font-medium text-green-600">
                  {formatCurrency(resumoCaixa.totalVendas)}
                </span>
              </div>
              <div className="border-t pt-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Dinheiro</span>
                  <span className="font-medium">
                    {formatCurrency(resumoCaixa.totalCache)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">TPA</span>
                  <span className="font-medium">
                    {formatCurrency(resumoCaixa.totalTPA)}
                  </span>
                </div>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Faturas</span>
                <Badge variant="outline">{resumoCaixa.totalFaturas}</Badge>
              </div>
              <div className="border-t pt-2">
                <div className="flex justify-between font-semibold text-base">
                  <span>Saldo Final</span>
                  <span className="text-violet-700">
                    {formatCurrency(resumoCaixa.saldoFinal)}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-start gap-2 p-3 bg-red-50 rounded-lg text-sm text-red-700">
              <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">Atenção!</p>
                <p>
                  Ao fechar o caixa, não será possível realizar mais vendas
                  neste turno.
                </p>
              </div>
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setShowFecharModal(false)}>
              Cancelar
            </Button>
            <Button
              onClick={handleFecharCaixa}
              className="bg-red-600 hover:bg-red-700"
            >
              <Lock className="w-4 h-4 mr-2" />
              Confirmar Fechamento
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

// ==================== COMPONENTE ADMIN/GERENTE ====================
const CaixaAdmin = () => {
  const [caixas, setCaixas] = useState<CaixaData[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("todos");
  const [selectedCaixa, setSelectedCaixa] = useState<CaixaData | null>(null);
  const [detalhesOpen, setDetalhesOpen] = useState(false);

  useEffect(() => {
    carregarCaixas();
  }, []);

  const carregarCaixas = () => {
    const allCaixas: CaixaData[] = [];
    // Buscar todas as chaves de caixa no localStorage
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith("caixa-")) {
        try {
          const caixaData = JSON.parse(localStorage.getItem(key) || "{}");
          allCaixas.push({
            id: key,
            ...caixaData,
          });
        } catch {
          // Ignorar dados inválidos
        }
      }
    }
    // Ordenar por data de abertura (mais recente primeiro)
    allCaixas.sort(
      (a, b) =>
        new Date(b.dataAbertura).getTime() - new Date(a.dataAbertura).getTime(),
    );
    setCaixas(allCaixas);
  };

  const filteredCaixas = caixas.filter((caixa) => {
    const matchesSearch =
      caixa.operador?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      caixa.id?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      filterStatus === "todos" ||
      (filterStatus === "aberto" && caixa.aberto) ||
      (filterStatus === "fechado" && !caixa.aberto);
    return matchesSearch && matchesStatus;
  });

  const totalAberto = caixas.filter((c) => c.aberto).length;
  const totalFechado = caixas.filter((c) => !c.aberto).length;
  const totalMovimentado = caixas.reduce(
    (sum, c) => sum + (c.resumoFinal?.totalVendas || 0),
    0,
  );

  return (
    <div className="space-y-6">
      {/* Cards de Resumo Geral */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-0 shadow-lg bg-gradient-to-r from-violet-600 to-purple-600 text-white">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-white/80">Total de Caixas</p>
                <p className="text-2xl font-bold">{caixas.length}</p>
              </div>
              <Wallet className="w-8 h-8 text-white/60" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-lg bg-gradient-to-r from-green-500 to-green-600 text-white">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-white/80">Caixas Abertos</p>
                <p className="text-2xl font-bold">{totalAberto}</p>
              </div>
              <Unlock className="w-8 h-8 text-white/60" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-lg bg-gradient-to-r from-red-500 to-red-600 text-white">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-white/80">Caixas Fechados</p>
                <p className="text-2xl font-bold">{totalFechado}</p>
              </div>
              <Lock className="w-8 h-8 text-white/60" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-lg bg-gradient-to-r from-blue-500 to-blue-600 text-white">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-white/80">Total Movimentado</p>
                <p className="text-2xl font-bold">
                  {formatCurrency(totalMovimentado)}
                </p>
              </div>
              <DollarSign className="w-8 h-8 text-white/60" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filtros */}
      <Card className="border-0 shadow-lg">
        <CardContent className="p-4">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Pesquisar por operador..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos</SelectItem>
                <SelectItem value="aberto">Abertos</SelectItem>
                <SelectItem value="fechado">Fechados</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Tabela de Caixas */}
      <Card className="border-0 shadow-lg overflow-hidden">
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-gray-50">
              <TableRow>
                <TableHead className="text-xs">Operador</TableHead>
                <TableHead className="text-xs">Data Abertura</TableHead>
                <TableHead className="text-xs">Data Fechamento</TableHead>
                <TableHead className="text-xs">Valor Inicial</TableHead>
                <TableHead className="text-xs text-right">
                  Total Vendas
                </TableHead>
                <TableHead className="text-xs text-right">
                  Saldo Final
                </TableHead>
                <TableHead className="text-xs">Status</TableHead>
                <TableHead className="text-xs text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCaixas.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    className="text-center py-8 text-gray-500"
                  >
                    Nenhum caixa encontrado
                  </TableCell>
                </TableRow>
              ) : (
                filteredCaixas.map((caixa) => (
                  <TableRow key={caixa.id} className="hover:bg-gray-50">
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-gray-400" />
                        <span className="font-medium text-sm">
                          {caixa.operador}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">
                      {formatDate(caixa.dataAbertura)}
                    </TableCell>

                    {/*
                     * Quando passar 1 dia depois de da data de abertura o caixa é fechado
                     * e ao invés da data Fechamento ficar __ deve ficar com o final do dia !
                     */}

                    <TableCell className="text-sm">
                      {caixa.dataFechamento
                        ? formatDate(caixa.dataFechamento)
                        : "—"}
                    </TableCell>
                    <TableCell className="text-sm">
                      {formatCurrency(caixa.valorInicial)}
                    </TableCell>
                    <TableCell className="text-sm text-right font-medium text-green-600">
                      {formatCurrency(caixa.resumoFinal?.totalVendas || 0)}
                    </TableCell>
                    <TableCell className="text-sm text-right font-semibold text-violet-600">
                      {formatCurrency(
                        caixa.resumoFinal?.saldoFinal || caixa.valorInicial,
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={
                          caixa.aberto
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }
                      >
                        {caixa.aberto ? "Aberto" : "Fechado"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedCaixa(caixa);
                          setDetalhesOpen(true);
                        }}
                        className="h-8"
                      >
                        <Eye className="w-3 h-3 mr-1" />
                        Detalhes
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Modal de Detalhes */}
      <Dialog open={detalhesOpen} onOpenChange={setDetalhesOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl">
              <FileText className="w-5 h-5 text-violet-600" />
              Detalhes do Caixa
            </DialogTitle>
            <DialogDescription>
              Resumo completo do turno de {selectedCaixa?.operador}
            </DialogDescription>
          </DialogHeader>
          {selectedCaixa && (
            <div className="space-y-4 py-4">
              <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Operador</span>
                  <span className="font-medium">{selectedCaixa.operador}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Status</span>
                  <Badge
                    className={
                      selectedCaixa.aberto
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }
                  >
                    {selectedCaixa.aberto ? "Aberto" : "Fechado"}
                  </Badge>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Abertura</span>
                  <span className="font-medium">
                    {formatDate(selectedCaixa.dataAbertura)}
                  </span>
                </div>
                {selectedCaixa.dataFechamento && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Fechamento</span>
                    <span className="font-medium">
                      {formatDate(selectedCaixa.dataFechamento)}
                    </span>
                  </div>
                )}
                <div className="border-t pt-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Valor Inicial</span>
                    <span className="font-medium">
                      {formatCurrency(selectedCaixa.valorInicial)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Total Vendas</span>
                    <span className="font-medium text-green-600">
                      {formatCurrency(
                        selectedCaixa.resumoFinal?.totalVendas || 0,
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="flex gap-2 text-gray-500">
                      <Coins className="size-4 text-amber-600" />
                      Dinheiro
                    </span>
                    <span className="font-medium">
                      {formatCurrency(
                        selectedCaixa.resumoFinal?.totalCache || 0,
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="flex gap-2 text-gray-500">
                      <CreditCard className="size-4 text-amber-600" />
                      TPA
                    </span>
                    <span className="font-medium">
                      {formatCurrency(selectedCaixa.resumoFinal?.totalTPA || 0)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Faturas</span>
                    <Badge variant="outline">
                      {selectedCaixa.resumoFinal?.totalFaturas || 0}
                    </Badge>
                  </div>
                </div>
                <div className="border-t pt-2">
                  <div className="flex justify-between font-semibold text-base">
                    <span>Saldo Final</span>
                    <span className="text-violet-700">
                      {formatCurrency(
                        selectedCaixa.resumoFinal?.saldoFinal ||
                          selectedCaixa.valorInicial,
                      )}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
          <div className="flex justify-end">
            <Button variant="outline" onClick={() => setDetalhesOpen(false)}>
              Fechar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

// ==================== COMPONENTE PRINCIPAL ====================
export const Caixa = () => {
  const { user } = useAuthStore();

  const userRole = user?.role?.toUpperCase();
  const isAdmin =
    userRole === "ADMIN" ||
    userRole === "ADMINISTRADOR" ||
    userRole === "GERENTE";
  const isOperator = userRole === "OPERADOR" || userRole === "OPERADOR_CAIXA";

  if (!isAdmin && !isOperator) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-200px)]">
        <Card className="max-w-md w-full">
          <CardContent className="p-8 text-center">
            <div className="inline-flex p-4 bg-red-100 rounded-full mb-4">
              <Lock className="w-12 h-12 text-red-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Acesso Restrito
            </h3>
            <p className="text-sm text-gray-500 mb-4">
              Você não tem permissão para acessar esta página.
            </p>
            <Button variant="outline" onClick={() => window.history.back()}>
              Voltar
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
          {isAdmin ? "Gestão de Caixas" : "Meu Caixa"}
        </h1>
        <p className="text-sm text-gray-600 mt-1">
          {isAdmin
            ? "Visualize e gerencie todos os caixas do sistema"
            : "Controle de abertura e fechamento do seu caixa"}
        </p>
      </div>

      {/* Conteúdo por perfil */}
      {isOperator ? (
        <CaixaOperador
          operadorNome={user?.name || "Operador"}
          operadorId={user?.id_user || user?.email || "operador"}
        />
      ) : (
        <CaixaAdmin />
      )}
    </div>
  );
};

export default Caixa;
