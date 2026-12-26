import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  format, parseISO, subDays, startOfDay, endOfDay, endOfMonth, eachDayOfInterval,
} from "date-fns";
import { ptBR } from "date-fns/locale";
import { toast } from "sonner";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DatePicker } from "@/components/ui/date-picker";
import { Download, Printer, RefreshCw, FileText, TrendingUp, Calendar } from "lucide-react";

import { vendaRoutes } from "@/modules/services/api/vendas";
import { useAuthStore } from "@/modules/services/store/auth-store";
import { openPrintWindow } from "@/lib/print/print-window";
import { buildVendasHtml } from "@/lib/print/report-builder";

interface Venda {
  id?: string;
  id_product?: string;
  name_product: string;
  price: string;
  quantity: string;
  category: string;
  created_at?: string;
  user?: { name: string };
  operador_nome?: string;
  operador?: string;
}

type PeriodKey = "today" | "week" | "month" | "year" | "custom";

const EMPRESA = {
  nome: "EKO - COMÉRCIO GERAL (SU), LDA",
  endereco1: "Rua Bairro Tala Hady, Nº A",
  endereco2: "Município do Cazenga — LUANDA, ANGOLA",
  nif: "5003862524",
};

const MONTHS = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

const money = (v: number) =>
  Number(v || 0).toLocaleString("pt-PT", { style: "currency", currency: "AOA", maximumFractionDigits: 0 });

const num = (v: any) => parseFloat(String(v ?? 0)) || 0;

const operador = (v: Venda) =>
  v.user?.name || v.operador_nome || v.operador || "Sistema";

const escapeXml = (s: unknown) =>
  String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

function getRange(period: PeriodKey, mes: string, ano: string, inicio?: Date, fim?: Date) {
  const now = new Date();
  if (period === "today") return { start: startOfDay(now), end: endOfDay(now) };
  if (period === "week") return { start: startOfDay(subDays(now, 6)), end: endOfDay(now) };
  if (period === "month") {
    const [y, m] = mes.split("-").map(Number);
    const s = new Date(y, m - 1, 1);
    return { start: s, end: endOfDay(endOfMonth(s)) };
  }
  if (period === "year") {
    const y = parseInt(ano, 10);
    return { start: new Date(y, 0, 1), end: endOfDay(new Date(y, 11, 31)) };
  }
  if (inicio && fim) return { start: startOfDay(inicio), end: endOfDay(fim) };
  return { start: new Date(1970, 0, 1), end: endOfDay(now) };
}

function describePeriod(period: PeriodKey, mes: string, ano: string) {
  if (period === "today") return `Hoje — ${format(new Date(), "dd/MM/yyyy")}`;
  if (period === "week") return "Últimos 7 dias";
  if (period === "month") { const [y, m] = mes.split("-").map(Number); return `${MONTHS[m - 1]} de ${y}`; }
  if (period === "year") return `Ano ${ano}`;
  return "Período personalizado";
}

function buildSaftXml(faturas: any[], start: Date, end: Date): string {
  const total = faturas.reduce((a, f) => a + (f.totais?.totalPagar || 0), 0);

  const invoices = faturas.map((f) => {
    const lines = (f.itens || []).map((it: any, i: number) => `
      <Line>
        <LineNumber>${i + 1}</LineNumber>
        <ProductCode>${escapeXml(it.codigo ?? `P${i + 1}`)}</ProductCode>
        <ProductDescription>${escapeXml(it.descricao)}</ProductDescription>
        <Quantity>${it.quantidade}</Quantity>
        <UnitPrice>${it.precoUnitario}</UnitPrice>
        <CreditAmount>${it.total}</CreditAmount>
        <Tax><TaxType>IVA</TaxType><TaxCountryRegion>AO</TaxCountryRegion><TaxCode>NOR</TaxCode><TaxPercentage>${it.taxaIVA ?? 14}</TaxPercentage></Tax>
      </Line>`).join("");

    return `
    <Invoice No="${escapeXml(f.numero)}" Hash="${escapeXml(f.hashFiscal ?? "")}">
      <InvoiceNo>${escapeXml(f.numero)}</InvoiceNo>
      <DocumentStatus><InvoiceStatus>N</InvoiceStatus><InvoiceStatusDate>${new Date(f.dataEmissao).toISOString()}</InvoiceStatusDate></DocumentStatus>
      <Hash>${escapeXml(f.hashFiscal ?? "")}</Hash>
      <CustomerID>${escapeXml(f.cliente?.codigoCliente ?? f.cliente?.nif ?? "")}</CustomerID>
      <CustomerName>${escapeXml(f.cliente?.nome ?? "")}</CustomerName>
      <InvoiceDate>${new Date(f.dataEmissao).toISOString().slice(0, 10)}</InvoiceDate>
      <InvoiceType>FT</InvoiceType>
      <Lines>${lines}</Lines>
      <DocumentTotals>
        <TaxPayable>${f.totais?.impostos ?? 0}</TaxPayable>
        <NetTotal>${f.totais?.semImpostos ?? 0}</NetTotal>
        <GrossTotal>${f.totais?.totalPagar ?? 0}</GrossTotal>
      </DocumentTotals>
    </Invoice>`;
  }).join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<AuditFile xmlns="urn:OECD:StandardAuditFile-Tax:AO_1.01_01">
  <Header>
    <AuditFileVersion>1.01_01</AuditFileVersion>
    <CompanyID>${escapeXml(EMPRESA.nif)}</CompanyID>
    <TaxRegistrationNumber>${escapeXml(EMPRESA.nif)}</TaxRegistrationNumber>
    <CompanyName>${escapeXml(EMPRESA.nome)}</CompanyName>
    <CompanyAddress><AddressDetail>${escapeXml(EMPRESA.endereco1)}</AddressDetail><City>${escapeXml(EMPRESA.endereco2)}</City><Country>AO</Country></CompanyAddress>
    <FiscalYear>${start.getFullYear()}</FiscalYear>
    <StartDate>${format(start, "yyyy-MM-dd")}</StartDate>
    <EndDate>${format(end, "yyyy-MM-dd")}</EndDate>
    <CurrencyCode>AOA</CurrencyCode>
    <DateCreated>${new Date().toISOString().slice(0, 10)}</DateCreated>
    <ProductID>EKO</ProductID><ProductVersion>1.0.0</ProductVersion>
  </Header>
  <MasterFiles>
    <Customer><CustomerID>*</CustomerID><AccountID>Desconhecido</AccountID><CustomerTaxID>999999999</CustomerTaxID><CompanyName>Consumidor Final</CompanyName></Customer>
  </MasterFiles>
  <SourceDocuments>
    <SalesInvoices>
      <NumberOfEntries>${faturas.length}</NumberOfEntries>
      <TotalDebit>0.00</TotalDebit>
      <TotalCredit>${total.toFixed(2)}</TotalCredit>
      ${invoices}
    </SalesInvoices>
  </SourceDocuments>
</AuditFile>`;
}

export function Relatorios() {
  const user = useAuthStore();

  const [period, setPeriod] = useState<PeriodKey>("today");
  const [mes, setMes] = useState(format(new Date(), "yyyy-MM"));
  const [ano, setAno] = useState(format(new Date(), "yyyy"));
  const [inicio, setInicio] = useState<Date>();
  const [fim, setFim] = useState<Date>();

  const { data: vendas, refetch } = useQuery({
    queryKey: ["produtos"],
    queryFn: () => vendaRoutes.getAll(),
  });

  const range = useMemo(() => getRange(period, mes, ano, inicio, fim), [period, mes, ano, inicio, fim]);

  const vendasPeriodo = useMemo<Venda[]>(() => {
    return ((vendas as Venda[]) ?? []).filter((v) => {
      if (!v.created_at) return false;
      const d = parseISO(v.created_at);
      return d >= range.start && d <= range.end;
    });
  }, [vendas, range]);

  const rows = useMemo(() => {
    const dias = eachDayOfInterval({ start: range.start, end: range.end });
    const byDay = new Map<string, Venda[]>();
    for (const v of vendasPeriodo) {
      const k = format(parseISO(v.created_at!), "yyyy-MM-dd");
      (byDay.get(k) ?? byDay.set(k, []).get(k)!).push(v);
    }
    return dias.map((d) => {
      const iso = format(d, "yyyy-MM-dd");
      const list = byDay.get(iso) ?? [];
      return {
        dia: format(d, "dd/MM/yyyy"),
        semana: format(d, "EEEE", { locale: ptBR }),
        vendas: list.length,
        receita: list.reduce((a, v) => a + num(v.price) * num(v.quantity), 0),
      };
    });
  }, [vendasPeriodo, range]);

  const totais = useMemo(() => ({
    vendas: rows.reduce((a, r) => a + r.vendas, 0),
    receita: rows.reduce((a, r) => a + r.receita, 0),
  }), [rows]);

  const faturas = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("invoices") || "[]").filter((f: any) => {
        const d = new Date(f.dataEmissao);
        return !isNaN(d.getTime()) && d >= range.start && d <= range.end;
      });
    } catch { return []; }
  }, [range]);

  const imprimir = () => {
    if (vendasPeriodo.length === 0) return toast.error("Sem vendas para imprimir");
    try {
      const grouped: Record<string, Venda[]> = {};
      for (const v of vendasPeriodo) {
        const k = format(parseISO(v.created_at!), "yyyy-MM-dd");
        (grouped[k] ||= []).push(v);
      }
      const html = buildVendasHtml({
        grouped,
        totals: { vendas: totais.vendas, receita: totais.receita, itens: 0, ticketMedio: totais.vendas ? totais.receita / totais.vendas : 0 },
        periodLabel: describePeriod(period, mes, ano),
        operator: user?.user?.name || "Sistema",
        getOperadorNome: operador,
      });
      openPrintWindow(html);
    } catch (e: any) {
      toast.error(e?.message === "POPUP_BLOCKED" ? "Permita pop-ups para imprimir" : "Erro ao gerar relatório");
    }
  };

  const exportarSaft = () => {
    if (faturas.length === 0) return toast.error("Sem faturas neste período");
    try {
      const xml = buildSaftXml(faturas, range.start, range.end);
      const blob = new Blob([xml], { type: "application/xml" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `SAFT_${format(range.start, "yyyyMMdd")}_${format(range.end, "yyyyMMdd")}.xml`;
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success(`SAF-T exportado (${faturas.length} faturas)`);
    } catch (e) {
      console.error(e);
      toast.error("Erro ao exportar SAF-T");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent flex items-center gap-2">
              <FileText className="w-7 h-7 text-violet-600" />
              Relatórios
            </h1>
            <p className="text-sm text-gray-500 mt-1 flex items-center gap-2">
              <span className="inline-block w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              Visualize vendas por período e exporte arquivos fiscais SAF-T
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => { refetch(); toast.success("Dados atualizados"); }}
              className="border-violet-200 hover:bg-violet-50"
            >
              <RefreshCw className="w-4 h-4 mr-2" /> Atualizar
            </Button>
            <Button
              size="sm"
              onClick={imprimir}
              className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white shadow-lg shadow-violet-200"
            >
              <Printer className="w-4 h-4 mr-2" /> Imprimir
            </Button>
            <Button
              size="sm"
              onClick={exportarSaft}
              className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-lg shadow-emerald-200"
            >
              <Download className="w-4 h-4 mr-2" /> Exportar SAF-T
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-violet-50/50">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Total de Vendas</p>
                <p className="text-2xl font-bold text-violet-700 mt-1">{totais.vendas}</p>
              </div>
              <div className="p-3 bg-violet-100/70 rounded-xl">
                <TrendingUp className="w-6 h-6 text-violet-600" />
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-emerald-50/50">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Receita Total</p>
                <p className="text-2xl font-bold text-emerald-700 mt-1">{money(totais.receita)}</p>
              </div>
              <div className="p-3 bg-emerald-100/70 rounded-xl">
                <FileText className="w-6 h-6 text-emerald-600" />
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-blue-50/50">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Período</p>
                <p className="text-sm font-bold text-blue-700 mt-1">{describePeriod(period, mes, ano)}</p>
              </div>
              <div className="p-3 bg-blue-100/70 rounded-xl">
                <Calendar className="w-6 h-6 text-blue-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="border-0 shadow-lg">
          <CardContent className="p-4 md:p-6">
            <div className="flex flex-col lg:flex-row lg:items-center gap-4">
              <Tabs value={period} onValueChange={(v) => setPeriod(v as PeriodKey)} className="w-full lg:w-auto">
                <TabsList className="grid grid-cols-5 w-full lg:w-auto bg-gray-100/80 p-1 rounded-xl">
                  {(["today", "week", "month", "year", "custom"] as const).map((p) => (
                    <TabsTrigger
                      key={p}
                      value={p}
                      className="text-xs rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-violet-700"
                    >
                      {{ today: "Hoje", week: "Semana", month: "Mês", year: "Ano", custom: "Personalizado" }[p]}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>

              <div className="flex flex-1 flex-wrap items-center gap-2">
                {period === "month" && (
                  <Select value={mes} onValueChange={setMes}>
                    <SelectTrigger className="w-full lg:w-44 h-9 border-0 bg-gray-100/80 rounded-lg">
                      <SelectValue placeholder="Mês" />
                    </SelectTrigger>
                    <SelectContent>
                      {MONTHS.map((m, i) => (
                        <SelectItem key={m} value={`${new Date().getFullYear()}-${String(i + 1).padStart(2, "0")}`}>
                          {m} {new Date().getFullYear()}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
                {period === "year" && (
                  <Select value={ano} onValueChange={setAno}>
                    <SelectTrigger className="w-full lg:w-32 h-9 border-0 bg-gray-100/80 rounded-lg">
                      <SelectValue placeholder="Ano" />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 5 }, (_, i) => (new Date().getFullYear() - i).toString()).map((y) => (
                        <SelectItem key={y} value={y}>{y}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
                {period === "custom" && (
                  <>
                    <DatePicker date={inicio} setDate={setInicio} placeholder="Data inicial" />
                    <DatePicker date={fim} setDate={setFim} placeholder="Data final" />
                  </>
                )}
                <Badge className="ml-auto bg-violet-100 text-violet-700 border-0 px-4 py-2 text-sm">
                  {totais.vendas} vendas • {money(totais.receita)}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-gradient-to-r from-violet-50 to-purple-50">
                <TableRow>
                  <TableHead className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Dia</TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Data</TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600 uppercase tracking-wide text-center">Vendas</TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600 uppercase tracking-wide text-right">Receita</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-12 text-gray-400">
                      <div className="flex flex-col items-center gap-2">
                        <FileText className="w-8 h-8 text-gray-300" />
                        <p className="font-medium">Sem vendas neste período</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : rows.map((r) => (
                  <TableRow key={r.dia} className="hover:bg-violet-50/40 transition-colors">
                    <TableCell className="capitalize font-medium text-sm">{r.semana}</TableCell>
                    <TableCell className="text-sm text-gray-500">{r.dia}</TableCell>
                    <TableCell className="text-center">
                      <Badge className={r.vendas > 0 ? "bg-emerald-100 text-emerald-700 border-0" : "bg-gray-100 text-gray-400 border-0"}>
                        {r.vendas}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-medium text-sm">{money(r.receita)}</TableCell>
                  </TableRow>
                ))}
                <TableRow className="bg-gradient-to-r from-violet-50 to-purple-50 font-bold border-t-2 border-violet-100">
                  <TableCell colSpan={2} className="text-right text-sm uppercase tracking-wide">Total</TableCell>
                  <TableCell className="text-center text-violet-700">{totais.vendas}</TableCell>
                  <TableCell className="text-right text-violet-700">{money(totais.receita)}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </Card>
      </div>
    </div>
  );
}

export default Relatorios;