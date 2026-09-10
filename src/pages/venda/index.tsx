import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import type { IProduct } from "@/interfaces/routes/product";
import { clientRoutes } from "@/modules/services/api/clients";
import { productRoutes } from "@/modules/services/api/product";
import { vendaRoutes } from "@/modules/services/api/vendas";
import { useAuthStore } from "@/modules/services/store/auth-store";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Trash2Icon,
  ShoppingCart,
  Search,
  Package,
  CreditCard,
  Users,
  Calendar,
  Printer,
  LoaderCircle,
  Banknote,
  ShoppingBag,
  User,
  Box,
  Receipt,
  PlusCircle,
  MinusCircle,
  X,
  Check,
  FileText,
  Download,
  History,
  Eye,
  Lock,
  Unlock,
  AlertTriangle,
  Archive,
  ArrowRight,
  BadgePercent,
  Copy,
} from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { toast } from "sonner";
import { format } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { pt } from "date-fns/locale";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import QRCode from "qrcode";
import { ConfirmDeleteModal } from "@/components/confirm-delete-modal";
import {
  submitDocumentoToAGT,
  type AgtDocumento,
} from "@/modules/services/api/agt";
import { createFatura, faturaRoutes } from "@/modules/services/api/fatura";

/* ============================================================
   TIPOS
   ============================================================ */
interface CartItem {
  product: IProduct;
  quantity: number;
}

interface FaturaItem {
  codigo?: string;
  descricao: string;
  quantidade: number;
  precoUnitario: number;
  desconto?: number;
  valor: number;
  imposto: number;
  total: number;
  taxaIVA?: number;
}

interface Retencao {
  tipo: string;
  imposto: string;
  taxa: number;
  valor: number;
}

interface FaturaData {
  id?: string;
  numero: string;
  dataEmissao: Date;
  dataVencimento?: Date;
  cliente: {
    nome: string;
    nif?: string;
    endereco?: string;
    telefone?: string;
    email?: string;
    codigoCliente?: string;
  };
  empresa: {
    nome: string;
    nif: string;
    endereco: string;
    telefone: string;
    email?: string;
    regimeIVA?: string;
    codigoEstabelecimento?: string;
  };
  itens: FaturaItem[];
  totais: {
    semImpostos: number;
    impostos: number;
    descontos: number;
    totalPagar: number;
  };
  retencoes?: Retencao[];
  formaPagamento: string;
  operador: string;
  hashFiscal?: string;
  qrCodeData?: string;
  status?: "EMITIDA" | "CANCELADA" | "PAGA";
  statusAGT?: "PENDENTE" | "ENVIADO" | "ERRO";
  observacoes?: string;
  descontoInfo?: {
    tipo: "PERCENTUAL" | "VALOR";
    valor: number;
    autorizadoPor?: string;
    justificativa?: string;
    dataAutorizacao?: Date;
  };
}

interface IClient {
  id_client: string;
  name: string;
  nif?: string;
  email?: string;
  telefone?: string;
  endereco?: string;
}

/* ============================================================
   HELPERS
   ============================================================ */
const formatCurrency = (value: number): string =>
  value?.toLocaleString("pt-PT", {
    style: "currency",
    currency: "AOA",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const formatDate = (date: Date): string =>
  format(new Date(date), "dd/MM/yyyy - HH:mm", { locale: pt });

/** Converte FaturaBackend (string ISO) -> FaturaData (Date) */
const normalizeFatura = (raw: any): FaturaData => ({
  ...raw,
  dataEmissao: new Date(raw.dataEmissao),
  dataVencimento: raw.dataVencimento ? new Date(raw.dataVencimento) : undefined,
  descontoInfo: raw.descontoInfo
    ? {
      ...raw.descontoInfo,
      dataAutorizacao: raw.descontoInfo.dataAutorizacao
        ? new Date(raw.descontoInfo.dataAutorizacao)
        : undefined,
    }
    : undefined,
});

const EMPRESA_INFO = {
  nome: "EKO - COMÉRCIO GERAL (SU), LDA",
  nif: "5003862524",
  endereco:
    "Rua Bairro Tala Hady, Nº A, Município do Cazenga - LUANDA, ANGOLA",
  telefone: "+244 923 456 789",
  email: "eko.comercial@eko.ao",
  regimeIVA: "Regime Normal",
  codigoEstabelecimento: "001",
};

/* ============================================================
   RÓTULOS DAS VIAS (até 5)
   ============================================================ */
const ROTULOS_VIAS = [
  "ORIGINAL",
  "DUPLICADO",
  "TRIPLICADO",
  "QUADRUPLICADO",
  "QUINTUPLICADO",
] as const;

/* ============================================================
   MODAL ABERTURA CAIXA
   ============================================================ */
const ModalAberturaCaixa = ({
  open,
  onClose,
  onConfirm,
  operador,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: (valorInicial: number) => void;
  operador: string;
}) => {
  const [valorInicial, setValorInicial] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleConfirm = () => {
    const valor = parseFloat(valorInicial);
    setIsLoading(true);
    setTimeout(() => {
      onConfirm(valor);
      setValorInicial("");
      setIsLoading(false);
    }, 800);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-yellow-100 mb-4">
            <Banknote className="w-6 h-6 text-yellow-600" />
          </div>
          <DialogTitle className="text-center text-xl">Abrir Caixa</DialogTitle>
          <DialogDescription className="text-center">
            Informe o valor inicial do troco para iniciar o turno de vendas
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Data de Abertura
            </label>
            <Input
              value={format(new Date(), "dd/MM/yyyy - HH:mm", { locale: pt })}
              disabled
              className="bg-gray-50"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Operador</label>
            <Input value={operador} disabled className="bg-gray-50" />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Valor Inicial (Troco) <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Input
                type="text"
                inputMode="decimal"
                placeholder="Ex: 50.000,00"
                value={valorInicial}
                onChange={(e) => {
                  const rawValue = e.target.value.replace(/[^\d.,]/g, "");
                  const normalizedValue = rawValue.replace(/,/g, ".");
                  const parts = normalizedValue.split(".");
                  if (parts.length > 2) return;
                  if (parts[1] && parts[1].length > 2) {
                    parts[1] = parts[1].substring(0, 2);
                  }
                  setValorInicial(parts.join("."));
                }}
                className="pl-10"
                autoFocus
              />
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-500">
                AOA
              </span>
            </div>
            <p className="text-xs text-gray-500">
              Este valor será usado como troco inicial do caixa
            </p>
          </div>
        </div>

        <div className="flex gap-2 justify-end">
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={isLoading}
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
  );
};

/* ============================================================
   MODAL ESCOLHA DE VIAS
   ============================================================ */
const ModalEscolhaVias = ({
  open,
  onClose,
  onConfirm,
  faturaNumero,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: (vias: number) => void;
  faturaNumero: string;
}) => {
  const [vias, setVias] = useState(2);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-violet-100 mb-4">
            <Copy className="w-6 h-6 text-violet-600" />
          </div>
          <DialogTitle className="text-center text-xl">
            Quantas vias?
          </DialogTitle>
          <DialogDescription className="text-center">
            Fatura <strong>{faturaNumero}</strong>
            <br />
            Escolha quantas cópias deseja imprimir
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-4 gap-2 py-4">
          {[1, 2, 3, 4].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setVias(n)}
              className={`flex flex-col items-center justify-center rounded-lg border-2 p-3 transition ${vias === n
                ? "border-violet-600 bg-violet-50 text-violet-700"
                : "border-gray-200 hover:border-violet-300 hover:bg-violet-50/50"
                }`}
            >
              <span className="text-2xl font-bold">{n}</span>
              <span className="text-[10px] uppercase tracking-wider mt-1">
                {n === 1 ? "via" : "vias"}
              </span>
            </button>
          ))}
        </div>

        <div className="bg-gray-50 rounded-lg p-3 text-xs text-gray-600 space-y-1">
          <div className="font-medium text-gray-700 mb-1">Vais imprimir:</div>
          {Array.from({ length: vias }, (_, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-violet-100 text-violet-700 text-[10px] font-bold">
                {i + 1}
              </span>
              <span className="font-medium">{ROTULOS_VIAS[i]}</span>
            </div>
          ))}
        </div>

        <div className="flex gap-2 justify-end pt-2">
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            onClick={() => onConfirm(vias)}
            className="bg-violet-600 hover:bg-violet-700"
          >
            <Printer className="w-4 h-4 mr-2" />
            Imprimir {vias} {vias === 1 ? "via" : "vias"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

/* ============================================================
   VISUALIZAR FATURA
   ============================================================ */
const VisualizarFatura = ({
  open,
  onClose,
  faturaData,
  onPrintComplete,
}: {
  open: boolean;
  onClose: () => void;
  faturaData: FaturaData;
  onPrintComplete?: () => void;
}) => {
  const faturaRef = useRef<HTMLDivElement>(null);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState<string>("");
  const [viasModalOpen, setViasModalOpen] = useState(false);

  /* ---------- QR Code ---------- */
  useEffect(() => {
    const generateQRCode = async () => {
      if (!faturaData) return;
      try {
        const nifEmitente = faturaData.empresa.nif;
        const nifCliente = faturaData.cliente.nif || "999999999";
        const numeroFatura = faturaData.numero;
        const dataEmissao = format(faturaData.dataEmissao, "yyyy-MM-dd HH:mm:ss");
        const hashAGT = faturaData.hashFiscal || "";
        const total = Math.round(faturaData.totais.totalPagar * 100).toString();

        const dadosConcatenados = [
          faturaData.empresa.nif,
          faturaData.cliente.nif || "999999999",
          faturaData.numero,
          dataEmissao,
          faturaData.totais.totalPagar.toFixed(2),
          faturaData.itens
            .map(
              (i) =>
                `${i.codigo || "-"}|${i.quantidade}|${i.precoUnitario}|${i.total}`,
            )
            .join(";"),
        ].join("|");

        const encoder = new TextEncoder();
        const data = encoder.encode(dadosConcatenados);
        const hashBuffer = await crypto.subtle.digest("SHA-256", data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const hashSoftware = hashArray
          .map((b) => b.toString(16).padStart(2, "0"))
          .join("");

        const qrString = `${nifEmitente}*${nifCliente}*${numeroFatura}*${dataEmissao}*${hashAGT}*${total}*${hashSoftware}`;

        const url = await QRCode.toDataURL(qrString, {
          width: 300,
          margin: 1,
          errorCorrectionLevel: "M",
        });

        setQrCodeUrl(url);
      } catch (error) {
        console.error("Erro ao gerar QR Code:", error);
      }
    };

    generateQRCode();
  }, [faturaData]);

  /* ---------- PDF ---------- */
  const generatePDF = async () => {
    if (!faturaRef.current) return;
    setIsGeneratingPDF(true);
    try {
      const canvas = await html2canvas(faturaRef.current, {
        scale: 3,
        backgroundColor: "#ffffff",
        logging: false,
        useCORS: true,
      });
      const imgData = canvas.toDataURL("image/png", 1.0);

      const imgWidth = 80;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: [imgWidth, imgHeight],
      });

      pdf.addImage(imgData, "PNG", 0, 0, imgWidth, imgHeight);
      pdf.save(`Fatura_${faturaData.numero}.pdf`);
      toast.success("PDF gerado com sucesso!");
    } catch {
      toast.error("Erro ao gerar PDF!");
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  /* ---------- IMPRESSÃO (recebe nº de vias) ---------- */
  const handlePrint = async (vias: number) => {
    setIsPrinting(true);
    setViasModalOpen(false);

    try {
      if (qrCodeUrl) {
        await new Promise<void>((resolve) => {
          const img = new Image();
          img.onload = () => resolve();
          img.onerror = () => resolve();
          img.src = qrCodeUrl;
        });
      }

      const printContent = generateThermalPrintContent(vias);
      const printWindow = window.open("", "_blank", "width=400,height=800");
      if (!printWindow) {
        toast.error("Permita pop-ups para imprimir!");
        setIsPrinting(false);
        return;
      }

      printWindow.document.open();
      printWindow.document.write(printContent);
      printWindow.document.close();

      const images = Array.from(printWindow.document.images);
      await Promise.all(
        images.map(
          (img) =>
            new Promise<void>((resolve) => {
              if (img.complete) return resolve();
              img.onload = () => resolve();
              img.onerror = () => resolve();
            }),
        ),
      );

      try {
        await (printWindow.document as any).fonts?.ready;
      } catch {
        /* ignore */
      }

      await new Promise((r) => setTimeout(r, 250));

      printWindow.focus();
      printWindow.print();

      setTimeout(() => {
        printWindow.close();
        setIsPrinting(false);
        onPrintComplete?.();
        toast.success(
          `${vias} ${vias === 1 ? "via enviada" : "vias enviadas"} para impressão!`,
        );
      }, 900);
    } catch (err) {
      console.error(err);
      toast.error("Erro ao imprimir fatura!");
      setIsPrinting(false);
    }
  };

  /* ---------- HTML TÉRMICA (N vias) ---------- */
  const generateThermalPrintContent = (numVias: number) => {
    /* ============================================================
       Valores calculados
       ============================================================ */
    const subtotal = faturaData.totais.semImpostos;
    const iva = faturaData.totais.impostos;
    const total = faturaData.totais.totalPagar;
    const incidencia = subtotal;

    const formaPagamentoLabel =
      faturaData.formaPagamento === "CACHE"
        ? "Dinheiro"
        : faturaData.formaPagamento === "TPA"
          ? "Cartão"
          : faturaData.formaPagamento === "MISTO"
            ? "Misto"
            : faturaData.formaPagamento;

    // Valor por extenso
    const valorPorExtenso = (v: number): string => {
      const inteiro = Math.floor(v);
      const centavos = Math.round((v - inteiro) * 100);
      const unidades = [
        "Zero", "Um", "Dois", "Três", "Quatro", "Cinco", "Seis", "Sete",
        "Oito", "Nove", "Dez", "Onze", "Doze", "Treze", "Catorze", "Quinze",
        "Dezasseis", "Dezassete", "Dezoito", "Dezanove",
      ];
      const dezenas = [
        "", "", "Vinte", "Trinta", "Quarenta", "Cinquenta", "Sessenta",
        "Setenta", "Oitenta", "Noventa",
      ];
      const centenas = [
        "", "Cento", "Duzentos", "Trezentos", "Quatrocentos", "Quinhentos",
        "Seiscentos", "Setecentos", "Oitocentos", "Novecentos",
      ];
      const escreverGrupo = (n: number): string => {
        if (n === 0) return "";
        if (n < 20) return unidades[n];
        if (n < 100) {
          const d = Math.floor(n / 10);
          const u = n % 10;
          return u === 0 ? dezenas[d] : `${dezenas[d]} e ${unidades[u]}`;
        }
        const c = Math.floor(n / 100);
        const resto = n % 100;
        const prefix = n === 100 ? "Cem" : centenas[c];
        return resto === 0 ? prefix : `${prefix} e ${escreverGrupo(resto)}`;
      };
      if (inteiro === 0) {
        return centavos > 0
          ? `${unidades[centavos]} centavos`
          : "Zero kwanzas";
      }
      let resultado = "";
      const milhoes = Math.floor(inteiro / 1_000_000);
      const milhares = Math.floor((inteiro % 1_000_000) / 1000);
      const restoFinal = inteiro % 1000;
      if (milhoes > 0) {
        resultado +=
          milhoes === 1 ? "Um milhão" : `${escreverGrupo(milhoes)} milhões`;
      }
      if (milhares > 0) {
        if (resultado) resultado += " ";
        resultado += milhares === 1 ? "Mil" : `${escreverGrupo(milhares)} mil`;
      }
      if (restoFinal > 0) {
        if (resultado) resultado += " e ";
        resultado += escreverGrupo(restoFinal);
      }
      return `${resultado} kwanzas${centavos > 0 ? ` e ${unidades[centavos]} centavos` : ""}`;
    };

    const totalExtenso = valorPorExtenso(total);

    /* ============================================================
       Renderiza UMA via
       ============================================================ */
    const renderVia = (tipo: string) => `
      <div class="page">
        <div class="via-label">${tipo}</div>

        <div class="header">
          <div class="company-name">${faturaData.empresa.nome}</div>
          <div class="company-line">
            <strong>Endereço:</strong> ${faturaData.empresa.endereco}<br>
            <strong>NIF:</strong> ${faturaData.empresa.nif}<br>
            <strong>Telefone:</strong> ${faturaData.empresa.telefone}<br>
            <strong>Email:</strong> ${faturaData.empresa.email ?? "n/d"}
          </div>
        </div>

        <div class="doc-header">
          <span class="doc-num">Nº 0</span>
          <span class="doc-title">Factura/Recibo ${faturaData.numero}</span>
        </div>
        <div class="doc-date">
          Data de Emissão: ${format(faturaData.dataEmissao, "dd-MM-yyyy HH:mm")}
        </div>

        <div class="cliente-box">
          <div><strong>Cliente:</strong> <span class="nome">${faturaData.cliente.nome}</span></div>
          ${faturaData.cliente.nif ? `<div><strong>NIF:</strong> ${faturaData.cliente.nif}</div>` : ""}
        </div>

        <table class="items">
          <thead>
            <tr class="sub-header">
              <th colspan="2" style="text-align:left;">Original</th>
              <th colspan="3" style="text-align:right;">Loja</th>
            </tr>
            <tr>
              <th class="col-qtd">Qtd</th>
              <th class="col-desc" style="text-align:right;">Descrição</th>
              <th class="col-preco">Preço Un.</th>
              <th class="col-iva">IVA%</th>
              <th class="col-total">Total</th>
            </tr>
          </thead>
          <tbody>
            ${faturaData.itens
        .map(
          (item) => `
              <tr>
                <td colspan="5" class="desc">${item.descricao}</td>
              </tr>
              <tr>
                <td class="qtd">${item.quantidade}</td>
                <td></td>
                <td class="preco">${formatCurrency(item.precoUnitario)}</td>
                <td class="iva">${item.taxaIVA ?? 14}</td>
                <td class="total">${formatCurrency(item.total)}</td>
              </tr>
            `,
        )
        .join("")}
          </tbody>
        </table>

        <div class="tabela-footer">
          <div>
            <span class="label">Incidência</span>
            <span class="valor">${formatCurrency(incidencia)}</span>
          </div>
          <div>
            <span class="label">Imposto</span>
            <span class="valor">${formatCurrency(iva)}</span>
          </div>
          <div>
            <span class="label">Regime</span>
            <span class="valor">Regime Geral</span>
          </div>
        </div>

        <div class="totais-box">
          <div class="totais-row">
            <span>Total líquido:</span>
            <span>${formatCurrency(subtotal)}</span>
          </div>
          <div class="totais-row">
            <span>Desc. Comercial:</span>
            <span>${formatCurrency(faturaData.totais.descontos ?? 0)}</span>
          </div>
          <div class="totais-row">
            <span>Desc. Financeiro:</span>
            <span>0,00</span>
          </div>
          <div class="totais-row">
            <span>IVA:</span>
            <span>${formatCurrency(iva)}</span>
          </div>
          <div class="totais-row total">
            <span>Total(Kz):</span>
            <span>${formatCurrency(total)}</span>
          </div>
        </div>

        <table class="pgto">
          <thead>
            <tr>
              <th style="width:40%;">Forma Pagamento</th>
              <th style="width:20%;">Ref.</th>
              <th style="width:40%;text-align:right;">Valor</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>${formaPagamentoLabel}</td>
              <td></td>
              <td class="valor">${formatCurrency(total)}</td>
            </tr>
          </tbody>
        </table>

        <div class="troco-box">
          <span>Troco:</span>
          <span>0,00</span>
        </div>

        <div class="extenso">
          Recebemos a quantia de: <strong>${totalExtenso}</strong>
        </div>

        <div class="footer-legal">
          "Os bens ou serviços foram colocados à disposição do cliente no(a) Loja,
          aos ${format(faturaData.dataEmissao, "yyyy-MM-dd HH:mm:ss")}.<br>
          Não aceitamos devolução/Troca"
        </div>
      </div>
    `;

    /* ============================================================
       Gera as N vias separadas por linha de corte
       ============================================================ */
    const viasHtml = Array.from({ length: numVias }, (_, i) => {
      const rotulo = ROTULOS_VIAS[i] ?? `${i + 1}ª VIA`;
      const isUltima = i === numVias - 1;
      return `
        ${renderVia(rotulo)}
        ${!isUltima ? `<div class="cut-line">- - - - - - - - - - - - - - - - - - - - - - - - - - - -</div>` : ""}
      `;
    }).join("");

    return `<!DOCTYPE html>
<html lang="pt">
<head>
<meta charset="UTF-8">
<title>Fatura ${faturaData.numero}</title>
<style>
  @page {
    size: 80mm auto;
    margin: 0;
  }

  *, *::before, *::after {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  html, body {
    width: 80mm;
    background: #fff;
    color: #000;
    font-family: Arial, Helvetica, "Segoe UI", sans-serif;
    font-size: 8pt;
    line-height: 1.25;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  .page {
    width: 80mm;
    padding: 3mm 3mm 4mm;
    page-break-inside: avoid;
    break-inside: avoid;
  }

  .via-label {
    text-align: center;
    font-weight: 700;
    font-size: 9pt;
    letter-spacing: 2px;
    text-transform: uppercase;
    border: 1px solid #000;
    padding: 0.6mm 0;
    margin-bottom: 1.5mm;
    background: #f0f0f0;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  .cut-line {
    text-align: center;
    font-size: 7pt;
    letter-spacing: 3px;
    margin: 3mm 0;
    color: #000;
    page-break-after: always;
    break-after: page;
  }

  .header { text-align: center; margin-bottom: 2mm; }
  .company-name { font-size: 10pt; font-weight: 700; margin-bottom: 0.6mm; }
  .company-line { font-size: 7pt; line-height: 1.3; }
  .company-line strong { font-weight: 700; }

  .doc-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 9pt;
    font-weight: 700;
    margin: 1.5mm 0 1mm;
  }
  .doc-num { font-size: 8pt; }
  .doc-title { font-size: 9pt; }
  .doc-date { font-size: 7.5pt; margin-bottom: 1.5mm; }

  .cliente-box {
    border: 1.5px dotted #000;
    border-radius: 3mm;
    padding: 1.5mm 2mm;
    margin-bottom: 1.5mm;
    font-size: 7.5pt;
    line-height: 1.3;
  }
  .cliente-box .nome {
    font-family: "Courier New", monospace;
    font-size: 9pt;
    font-weight: 700;
  }

  table.items {
    width: 100%;
    border-collapse: collapse;
    margin: 1mm 0;
    font-size: 7pt;
  }
  table.items thead th {
    font-weight: 700;
    text-align: center;
    padding: 0.8mm 0.3mm;
    border-bottom: 1px solid #000;
  }
  table.items thead .col-qtd { width: 8%; }
  table.items thead .col-desc { width: 40%; }
  table.items thead .col-preco { width: 18%; }
  table.items thead .col-iva { width: 10%; }
  table.items thead .col-total { width: 24%; }
  table.items thead .sub-header {
    font-size: 6.5pt;
    font-weight: 400;
    font-style: italic;
    padding-bottom: 0.4mm;
  }
  table.items tbody td {
    padding: 0.6mm 0.3mm;
    font-size: 7pt;
    vertical-align: top;
  }
  table.items tbody .desc {
    text-align: center;
    font-weight: 400;
    padding-bottom: 0.3mm;
    border-bottom: 1px dotted #999;
  }
  table.items tbody .qtd { text-align: center; font-weight: 700; }
  table.items tbody .preco { text-align: right; }
  table.items tbody .iva { text-align: center; }
  table.items tbody .total { text-align: right; font-weight: 700; }

  .tabela-footer {
    display: flex;
    justify-content: space-between;
    font-size: 6.5pt;
    margin: 1mm 0;
    padding-top: 0.6mm;
    border-top: 1px solid #000;
  }
  .tabela-footer > div {
    display: flex;
    flex-direction: column;
    align-items: center;
    flex: 1;
  }
  .tabela-footer .label { font-weight: 700; font-size: 6.5pt; }
  .tabela-footer .valor { font-size: 7pt; margin-top: 0.3mm; }

  .totais-box {
    border: 1px solid #000;
    padding: 1.2mm 1.5mm;
    margin: 1.5mm 0;
    font-size: 7.5pt;
  }
  .totais-row {
    display: flex;
    justify-content: space-between;
    margin: 0.4mm 0;
  }
  .totais-row.total {
    font-weight: 700;
    font-size: 10pt;
    margin-top: 0.8mm;
    padding-top: 0.6mm;
    border-top: 1px solid #000;
  }

  table.pgto {
    width: 100%;
    border-collapse: collapse;
    font-size: 7pt;
    margin: 1.5mm 0;
  }
  table.pgto thead th {
    font-weight: 700;
    text-align: center;
    padding: 0.6mm 0.3mm;
    border-top: 1px solid #000;
    border-bottom: 1px solid #000;
  }
  table.pgto tbody td {
    padding: 0.8mm 0.3mm;
    text-align: center;
  }
  table.pgto tbody .valor { text-align: right; font-weight: 700; }

  .troco-box {
    border: 1px solid #000;
    padding: 1mm 2mm;
    display: flex;
    justify-content: space-between;
    font-size: 8pt;
    font-weight: 700;
    margin: 1.5mm 0;
  }

  .extenso {
    font-style: italic;
    font-size: 7pt;
    margin: 1.5mm 0;
    line-height: 1.3;
  }
  .extenso strong { font-style: normal; }

  .footer-legal {
    font-size: 6.5pt;
    text-align: center;
    margin-top: 2mm;
    line-height: 1.3;
  }

  @media print {
    html, body { width: 80mm; }
    .page { padding: 2mm 2.5mm 3mm; }
    .via-label {
      background: #f0f0f0;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
  }
</style>
</head>
<body>
  ${viasHtml}
</body>
</html>`;
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-0 bg-gray-100">
          <div className="sticky top-0 z-10 bg-white border-b px-6 py-4 flex justify-between items-center shadow-sm">
            <DialogHeader className="p-0">
              <DialogTitle className="flex items-center gap-2 text-xl">
                <FileText className="w-5 h-5 text-violet-600" />
                Fatura - {faturaData.numero}
              </DialogTitle>
              <DialogDescription>
                Documento fiscal válido conforme legislação angolana
              </DialogDescription>
            </DialogHeader>
            <div className="flex gap-2">
              <Button
                onClick={generatePDF}
                disabled={isGeneratingPDF}
                className="bg-green-600 hover:bg-green-700"
              >
                {isGeneratingPDF ? (
                  <LoaderCircle className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Download className="w-4 h-4 mr-2" />
                )}
                PDF
              </Button>
              <Button
                onClick={() => setViasModalOpen(true)}
                disabled={isPrinting}
                className="bg-violet-600 hover:bg-violet-700"
              >
                {isPrinting ? (
                  <LoaderCircle className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Printer className="w-4 h-4 mr-2" />
                )}
                Imprimir
              </Button>
              <Button variant="outline" onClick={onClose}>
                <X className="w-4 h-4 mr-2" />
                Fechar
              </Button>
            </div>
          </div>

          {/* Preview */}
          <div
            ref={faturaRef}
            className="p-6 bg-white m-6 shadow-lg rounded-lg mx-auto"
            style={{
              fontFamily: "Arial, Helvetica, sans-serif",
              fontSize: "10px",
              width: "105mm",
              minHeight: "148mm",
            }}
          >
            <div className="text-center mb-3">
              <div className="font-bold text-sm">{faturaData.empresa.nome}</div>
              <div className="text-[10px]">{faturaData.empresa.endereco}</div>
              <div className="text-[10px]">
                Contacto: {faturaData.empresa.telefone}
              </div>
              <div className="text-[10px]">NIF: {faturaData.empresa.nif}</div>
            </div>

            <div className="text-center font-bold text-xs my-2">
              FACTURA / RECIBO
            </div>

            <div className="border-t-2 border-black my-2" />

            <div className="flex justify-between text-[10px]">
              <span className="font-bold">Fatura nº:</span>
              <span>{faturaData.numero}</span>
            </div>
            <div className="flex justify-between text-[10px]">
              <span className="font-bold">Data:</span>
              <span>{formatDate(faturaData.dataEmissao)}</span>
            </div>

            <div className="border-t border-dashed my-2" />

            <div className="flex justify-between text-[10px]">
              <span className="font-bold">Cliente:</span>
              <span>{faturaData.cliente.nome}</span>
            </div>
            {faturaData.cliente.nif && (
              <div className="flex justify-between text-[10px]">
                <span className="font-bold">NIF:</span>
                <span>{faturaData.cliente.nif}</span>
              </div>
            )}

            <div className="border-t-2 border-black my-2" />

            <table className="w-full text-[9px] border-collapse">
              <thead>
                <tr>
                  <th className="text-left border-b border-black py-1">
                    Descrição
                  </th>
                  <th className="text-center border-b border-black py-1">Qtd</th>
                  <th className="text-right border-b border-black py-1">Preço</th>
                  <th className="text-right border-b border-black py-1">Total</th>
                </tr>
              </thead>
              <tbody>
                {faturaData.itens.map((item, idx) => (
                  <tr
                    key={idx}
                    className="border-b border-dotted border-gray-400"
                  >
                    <td className="py-1">{item.descricao}</td>
                    <td className="text-center py-1">{item.quantidade}</td>
                    <td className="text-right py-1">
                      {formatCurrency(item.precoUnitario)}
                    </td>
                    <td className="text-right py-1">
                      {formatCurrency(item.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="border-t-2 border-black my-2" />

            <div className="flex justify-between text-[10px]">
              <span>Subtotal (sem IVA):</span>
              <span>{formatCurrency(faturaData.totais.semImpostos)}</span>
            </div>
            <div className="flex justify-between text-[10px]">
              <span>IVA (14%):</span>
              <span>{formatCurrency(faturaData.totais.impostos)}</span>
            </div>
            <div className="flex justify-between font-bold text-xs border-t border-black pt-1 mt-1">
              <span>TOTAL:</span>
              <span>{formatCurrency(faturaData.totais.totalPagar)}</span>
            </div>

            <div className="border-t border-dashed my-2" />

            <div className="flex justify-between text-[10px]">
              <span className="font-bold">Pagamento:</span>
              <span>{faturaData.formaPagamento}</span>
            </div>
            <div className="flex justify-between text-[10px]">
              <span className="font-bold">Operador:</span>
              <span>{faturaData.operador}</span>
            </div>

            {qrCodeUrl && (
              <div className="flex flex-col items-center mt-4">
                <p className="text-[9px] text-gray-500 mb-1">
                  QR Code Fiscal - AGT
                </p>
                <img
                  src={qrCodeUrl}
                  alt="QR Code Fiscal"
                  className="w-28 h-28"
                  style={{ imageRendering: "pixelated" }}
                />
              </div>
            )}

            <div className="mt-3 pt-2 border-t border-dashed text-center text-[9px] text-gray-600">
              <div>Obrigado pela preferência! Volte sempre.</div>
              <div className="mt-1">
                Documento processado por computador · Válido para efeitos
                fiscais
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal escolha de vias */}
      <ModalEscolhaVias
        open={viasModalOpen}
        onClose={() => setViasModalOpen(false)}
        onConfirm={(vias) => handlePrint(vias)}
        faturaNumero={faturaData.numero}
      />
    </>
  );
};

/* ============================================================
   HISTÓRICO
   ============================================================ */
const HistoricoFaturas = ({
  onSelectFatura,
  operadorId,
  operadorNome,
}: {
  onSelectFatura: (fatura: FaturaData) => void;
  operadorId: string;
  operadorNome: string;
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("todos");

  const { data: faturasBackend = [], isLoading } = useQuery({
    queryKey: ["faturas", operadorId],
    queryFn: async () => {
      const res = await faturaRoutes.getByOperador(operadorId);
      return (res || []).map(normalizeFatura);
    },
    enabled: !!operadorId,
    staleTime: 1000 * 30,
    refetchOnWindowFocus: true,
  });

  const faturas: FaturaData[] = faturasBackend;

  const filteredFaturas = faturas.filter((fatura) => {
    const matchesSearch =
      fatura.numero.toLowerCase().includes(searchTerm.toLowerCase()) ||
      fatura.cliente?.nome?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      filterStatus === "todos" || fatura.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="bg-gradient-to-r from-violet-600 to-purple-600 text-white">
        <CardTitle className="flex items-center gap-2">
          <History className="w-5 h-5" />
          Histórico de Faturas
          {isLoading && <LoaderCircle className="w-4 h-4 animate-spin ml-2" />}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        <div className="space-y-4">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Pesquisar por número ou cliente..."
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
                <SelectItem value="EMITIDA">Emitidas</SelectItem>
                <SelectItem value="PAGA">Pagas</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2 text-sm text-gray-500">
            <User className="w-4 h-4" />
            <span>
              Operador: <strong>{operadorNome}</strong>
            </span>
            <Badge variant="outline" className="ml-2">
              {faturas.length} fatura(s)
            </Badge>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nº Fatura</TableHead>
                  <TableHead>Data</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead>NIF</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredFaturas.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="text-center py-8 text-gray-500"
                    >
                      Nenhuma fatura encontrada
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredFaturas.map((fatura, idx) => (
                    <TableRow
                      key={fatura.id || `${fatura.numero}-${idx}`}
                      className="hover:bg-gray-50"
                    >
                      <TableCell className="font-mono font-medium">
                        {fatura.numero}
                      </TableCell>
                      <TableCell className="text-sm">
                        {formatDate(fatura.dataEmissao)}
                      </TableCell>
                      <TableCell>{fatura.cliente.nome}</TableCell>
                      <TableCell>{fatura.cliente.nif || "---"}</TableCell>
                      <TableCell className="text-right font-medium">
                        {formatCurrency(fatura.totais.totalPagar)}
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={
                            fatura.status === "EMITIDA"
                              ? "bg-blue-100 text-blue-700"
                              : "bg-green-100 text-green-700"
                          }
                        >
                          {fatura.status || "EMITIDA"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onSelectFatura(fatura)}
                            className="h-8"
                          >
                            <Eye className="w-3 h-3 mr-1" />
                            Visualizar
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onSelectFatura(fatura)}
                            className="h-8 bg-violet-50 hover:bg-violet-100"
                          >
                            <Printer className="w-3 h-3 mr-1" />
                            Reimprimir
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

/* ============================================================
   COMPONENTE PRINCIPAL VENDAS
   ============================================================ */
export const Vendas = () => {
  const user = useAuthStore();
  const queryClient = useQueryClient();

  const [discountReason, setDiscountReason] = useState("");

  const MAX_DISCOUNT_PERCENT_OPERATOR = 10;
  const MAX_DISCOUNT_PERCENT_MANAGER = 50;
  const MAX_DISCOUNT_VALUE_OPERATOR = 5000;
  const MAX_DISCOUNT_VALUE_MANAGER = 50000;

  const [discountType, setDiscountType] = useState<"PERCENTUAL" | "VALOR">(
    "PERCENTUAL",
  );
  const [discountValue, setDiscountValue] = useState<number>(0);
  const [applyDiscount, setApplyDiscount] = useState(false);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<IProduct | null>(null);

  const [caixaAberto, setCaixaAberto] = useState(false);
  const [showCaixaModal, setShowCaixaModal] = useState(false);
  const [showFecharCaixaModal, setShowFecharCaixaModal] = useState(false);
  const [resumoCaixa, setResumoCaixa] = useState({
    valorInicial: 0,
    totalVendas: 0,
    totalCache: 0,
    totalTPA: 0,
    totalMisto: 0,
    totalFaturas: 0,
    saldoFinal: 0,
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState<IClient | null>(null);
  const [visualizerOpen, setVisualizerOpen] = useState(false);
  const [historicoOpen, setHistoricoOpen] = useState(false);

  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  const [selectedProduct, setSelectedProduct] = useState<IProduct | null>(null);
  const [productQuantity, setProductQuantity] = useState<number>(1);

  const [paymentSplits, setPaymentSplits] = useState({ CACHE: 0, TPA: 0 });
  const [isNewClient, setIsNewClient] = useState(false);
  const [newClientData, setNewClientData] = useState({ name: "" });
  const [customerSearch, setCustomerSearch] = useState("");
  const [currentFaturaData, setCurrentFaturaData] =
    useState<FaturaData | null>(null);

  const { data: clients = [] } = useQuery({
    queryKey: ["clients"],
    queryFn: async () => clientRoutes.getAll(),
  });

  const { data: products = [], isLoading: loadingProducts } = useQuery({
    queryKey: ["produtos-vendidos"],
    queryFn: async () => productRoutes.getAll(),
  });

  useEffect(() => {
    verificarStatusCaixa();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getUserId = () => {
    const authUserId = user?.user?.id_user;
    if (authUserId) return authUserId;

    const localStorageUserId = localStorage.getItem("userId");
    if (localStorageUserId) {
      try {
        const parsedUser = JSON.parse(localStorageUserId);
        if (parsedUser?.user?.id_user) return parsedUser.user.id_user;
        if (parsedUser?.user?.id) return parsedUser.user.id;
        if (parsedUser?.id_user) return parsedUser.id_user;
        if (parsedUser?.id) return parsedUser.id;
      } catch (e) {
        console.error("Erro ao parsear localStorage: ", e);
      }
    }

    const possibleKeys = [
      "auth",
      "token",
      "auth-storage",
      "user-storage",
      "persist:auth",
    ];
    for (const key of possibleKeys) {
      const value = localStorage.getItem(key);
      if (value) {
        try {
          const parsed = JSON.parse(value);
          const id =
            parsed?.user?.id_user ||
            parsed?.user?.id ||
            parsed?.id_user ||
            parsed?.id;
          if (id) return id;
        } catch {
          /* ignore */
        }
      }
    }
    return null;
  };

  const checkDiscountLimits = () => {
    const userRole = user?.user?.role || "OPERADOR";
    const isManager = userRole === "GERENTE" || userRole === "ADMINISTRADOR";

    if (discountType === "PERCENTUAL") {
      const maxPercent = isManager
        ? MAX_DISCOUNT_PERCENT_MANAGER
        : MAX_DISCOUNT_PERCENT_OPERATOR;
      if (discountValue > maxPercent) {
        toast.error(`Desconto máximo permitido para ${userRole}: ${maxPercent}%`);
        return false;
      }
    } else {
      const maxValue = isManager
        ? MAX_DISCOUNT_VALUE_MANAGER
        : MAX_DISCOUNT_VALUE_OPERATOR;
      if (discountValue > maxValue) {
        toast.error(
          `Desconto máximo permitido para ${userRole}: ${formatCurrency(maxValue)}`,
        );
        return false;
      }
    }

    if (discountType === "PERCENTUAL" && discountValue > 5 && !discountReason) {
      toast.error("Justificativa obrigatória para descontos acima de 5%");
      return false;
    }

    return true;
  };

  const prepararFechamentoCaixa = () => {
    const userId = user?.user?.id_user || user?.user?.email;
    const dataHoje = new Date()?.toLocaleDateString("pt-PT");
    const caixaKey = `caixa-${userId}-${dataHoje}`;
    const caixaData = localStorage.getItem(caixaKey || "{}");

    const savedInvoices = JSON.parse(localStorage.getItem("invoices") || "[]");
    const minhasFaturas = savedInvoices.filter(
      (f: FaturaData) => f.operador === (user?.user?.name || "Operador"),
    );

    const totalVendas = minhasFaturas.reduce(
      (sum: number, f: FaturaData) => sum + f.totais.totalPagar,
      0,
    );
    let totalNumerario = minhasFaturas
      .filter(
        (f: FaturaData) =>
          f.formaPagamento.includes("Numerário") &&
          !f.formaPagamento.includes("TPA"),
      )
      .reduce((sum: number, f: FaturaData) => sum + f.totais.totalPagar, 0);
    let totalTPA = minhasFaturas
      .filter((f: FaturaData) => f.formaPagamento.includes("TPA"))
      .reduce((sum: number, f: FaturaData) => sum + f.totais.totalPagar, 0);

    const faturasMistas = minhasFaturas.filter((f: FaturaData) =>
      f.formaPagamento.includes("+"),
    );
    faturasMistas.forEach((f: FaturaData) => {
      const matchNumerario = f.formaPagamento.match(
        /Numerário:\s*([\d.,]+)\s*AOA/,
      );
      const matchTPA = f.formaPagamento.match(/TPA:\s*([\d.,]+)\s*AOA/);

      if (matchNumerario) {
        const valorNumerario = parseFloat(
          matchNumerario[1].replace(/\./g, "").replace(/,/g, "."),
        );
        totalNumerario += valorNumerario;
      }
      if (matchTPA) {
        const valorTPA = parseFloat(
          matchTPA[1].replace(/\./g, "").replace(/,/g, "."),
        );
        totalTPA += valorTPA;
      }
    });

    setResumoCaixa({
      valorInicial: caixaData ? JSON.parse(caixaData).valorInicial : 0,
      totalVendas,
      totalCache: totalNumerario,
      totalTPA,
      totalMisto: faturasMistas.length,
      totalFaturas: minhasFaturas.length,
      saldoFinal:
        (caixaData ? JSON.parse(caixaData).valorInicial : 0) + totalVendas,
    });
    setShowFecharCaixaModal(true);
  };

  const handleDeleteClick = (product: IProduct) => {
    const isExpired = new Date(product.date_validate as any) < new Date();
    setProductToDelete({
      id_product: product.id_product,
      name_product: product.name_product,
      price: product.price,
      quantity: product.quantity,
      date_validate: product.date_validate,
      category: product.category || "Sem categoria",
      estado: isExpired ? "EXPIRADO" : "NAO_VENDIDO",
    });
    setDeleteModalOpen(true);
  };

  const confirmDeleteProduct = async () => {
    if (!productToDelete) return;
    try {
      await productRoutes.deleteProduct(productToDelete.id_product);
      toast.success("Produto excluído com sucesso!");
      queryClient.invalidateQueries({ queryKey: ["produtos-vendidos"] });
    } catch (error) {
      toast.error("Erro ao eliminar produto!");
      throw error;
    }
  };

  const handleFecharCaixa = () => {
    const userId = user?.user?.id_user || user?.user?.email;
    const dataHoje = new Date()?.toLocaleDateString("pt-PT");
    const caixaKey = `caixa-${userId}-${dataHoje}`;

    const caixaData = JSON.parse(localStorage.getItem(caixaKey) || "{}");
    caixaData.aberto = false;
    caixaData.dataFechamento = new Date().toISOString();
    caixaData.resumoFinal = resumoCaixa;
    localStorage.setItem(caixaKey, JSON.stringify(caixaData));

    setCaixaAberto(false);
    setShowFecharCaixaModal(false);
    toast.success("Caixa fechado com sucesso! Até a próxima.");
  };

  const verificarStatusCaixa = () => {
    const userId = user?.user?.id_user || user?.user?.email;
    const dataHoje = new Date()?.toLocaleDateString("pt-PT");
    const caixaKey = `caixa-${userId}-${dataHoje}`;
    const caixaData = localStorage.getItem(caixaKey);

    if (caixaData) {
      const caixa = JSON.parse(caixaData);
      setCaixaAberto(caixa.aberto === true);
    } else {
      setCaixaAberto(false);
    }
  };

  const handleAbrirCaixa = (valorInicial: number) => {
    const userId = user?.user?.id_user || user?.user?.email;
    const dataHoje = new Date()?.toLocaleDateString("pt-PT");
    const caixaKey = `caixa-${userId}-${dataHoje}`;

    const caixaData = {
      aberto: true,
      valorInicial,
      dataAbertura: new Date().toISOString(),
      operador: user?.user?.name || user?.user?.email || "Desconhecido",
      vendas: [],
    };

    localStorage.setItem(caixaKey, JSON.stringify(caixaData));
    setCaixaAberto(true);
    setShowCaixaModal(false);
    toast.success("Caixa aberto com sucesso! Pode começar a vender.");
  };

  const addToCart = (product?: IProduct) => {
    const productToAdd = product || selectedProduct;
    if (!productToAdd) {
      toast.error("Selecione um produto!");
      return;
    }
    if (productQuantity < 1) {
      toast.error("A quantidade deve ser pelo menos 1!");
      return;
    }
    if (productQuantity > Number(productToAdd.quantity)) {
      toast.error(`Estoque insuficiente! Disponível: ${productToAdd.quantity}`);
      return;
    }

    const existingItem = cartItems.find(
      (item) => item.product.id_product === productToAdd.id_product,
    );
    if (existingItem) {
      const newQuantity = existingItem.quantity + productQuantity;
      if (newQuantity > Number(productToAdd.quantity)) {
        toast.error(`Estoque insuficiente! Disponível: ${productToAdd.quantity}`);
        return;
      }
      setCartItems(
        cartItems.map((item) =>
          item.product.id_product === productToAdd.id_product
            ? { ...item, quantity: newQuantity }
            : item,
        ),
      );
    } else {
      setCartItems([
        ...cartItems,
        { product: productToAdd, quantity: productQuantity },
      ]);
    }

    toast.success(`${productToAdd.name_product} adicionado ao carrinho!`);
    setSelectedProduct(null);
    setProductQuantity(1);
  };

  const removeFromCart = (productId: string) => {
    setCartItems(cartItems.filter((item) => item.product.id_product !== productId));
  };

  const updateCartQuantity = (productId: string, newQuantity: number) => {
    const item = cartItems.find((item) => item.product.id_product === productId);
    if (!item) return;
    if (newQuantity < 1) {
      removeFromCart(productId);
      return;
    }
    if (newQuantity > Number(item.product.quantity)) {
      toast.error(`Estoque insuficiente! Disponível: ${item.product.quantity}`);
      return;
    }
    setCartItems(
      cartItems.map((item) =>
        item.product.id_product === productId
          ? { ...item, quantity: newQuantity }
          : item,
      ),
    );
  };

  const clearCart = () => {
    setCartItems([]);
    setSelectedProduct(null);
    setProductQuantity(1);
  };

  const getFormaPagamento = (): string => {
    const temNumerario = (paymentSplits.CACHE || 0) > 0;
    const temTPA = (paymentSplits.TPA || 0) > 0;
    if (temNumerario && temTPA) return "MISTO";
    if (temNumerario) return "CACHE";
    if (temTPA) return "TPA";
    return "Não definido";
  };

  const generateFaturaData = (
    cliente: IClient,
    totalCartValueParam: number,
    numeroFatura?: string,
  ): FaturaData => {
    const clienteInfo = cliente || {
      id_client: "999",
      name: "Consumidor Final",
      nif: "999999999",
      endereco: "Não informado",
    };

    let totalDesconto = 0;

    const itens: FaturaItem[] = cartItems.map((item) => {
      const precoUnitario = parseFloat(item.product.price || "0");
      const valorBruto = precoUnitario * item.quantity;

      let descontoItem = 0;
      if (applyDiscount && discountValue > 0) {
        if (discountType === "PERCENTUAL") {
          descontoItem = valorBruto * (discountValue / 100);
        } else {
          const proporcao =
            totalCartValueParam > 0 ? valorBruto / totalCartValueParam : 0;
          descontoItem = discountValue * proporcao;
        }
      }
      totalDesconto += descontoItem;

      const valorComDesconto = valorBruto - descontoItem;
      const imposto = valorComDesconto * 0.14;

      return {
        codigo: item.product.id_product?.substring(0, 10) || "-",
        descricao: item.product.name_product || "Produto sem descrição",
        quantidade: item.quantity,
        precoUnitario,
        desconto: descontoItem,
        valor: valorComDesconto,
        imposto,
        total: valorComDesconto + imposto,
        taxaIVA: 14,
      };
    });

    const semImpostos = itens.reduce((sum, item) => sum + item.valor, 0);
    const impostos = itens.reduce((sum, item) => sum + item.imposto, 0);
    const formaPagamento = getFormaPagamento();

    return {
      id: Date.now().toString(),
      numero: `FR ${numeroFatura}`,
      dataEmissao: new Date(),
      cliente: {
        nome: clienteInfo.name,
        nif: clienteInfo.nif,
        endereco: clienteInfo.endereco,
        telefone: clienteInfo.telefone,
        email: clienteInfo.email,
        codigoCliente: clienteInfo.id_client,
      },
      empresa: EMPRESA_INFO,
      itens,
      totais: {
        semImpostos,
        impostos,
        descontos: totalDesconto,
        totalPagar: semImpostos + impostos,
      },
      formaPagamento,
      operador: user?.user?.name || "Sistema",
      status: "EMITIDA",
      descontoInfo: applyDiscount
        ? {
          tipo: discountType,
          valor: discountValue,
          autorizadoPor: user?.user?.name,
          justificativa: discountReason,
          dataAutorizacao: new Date(),
        }
        : undefined,
    };
  };

  const handleFinalizeSale = async () => {
    const totalPaid = (paymentSplits.CACHE || 0) + (paymentSplits.TPA || 0);
    const totalWithoutDiscount = totalCartValue - discountAmount;
    const totalWithIVA = totalWithoutDiscount * 1.14;

    if (cartItems.length === 0) {
      toast.error("Adicione pelo menos um produto ao carrinho!");
      return;
    }
    if (applyDiscount) {
      if (discountValue <= 0) {
        toast.error("Informe um valor de desconto válido!");
        return;
      }
      if (discountType === "PERCENTUAL" && discountValue > 100) {
        toast.error("Desconto percentual não pode exceder 100%");
        return;
      }
      if (discountType === "VALOR" && discountValue > totalCartValue) {
        toast.error("Desconto não pode exceder o valor total");
        return;
      }
      if (!checkDiscountLimits()) return;
    }

    if (totalPaid < totalWithIVA) {
      toast.error(
        `Valor pago insuficiente! Total: ${formatCurrency(
          totalWithIVA,
        )}, Pago: ${formatCurrency(totalPaid)}`,
      );
      return;
    }

    if (!paymentSplits.CACHE && !paymentSplits.TPA) {
      toast.error("Selecione pelo menos uma forma de pagamento!");
      return;
    }

    let clientToUse = selectedClient;
    if (isNewClient) {
      if (!newClientData.name) {
        toast.error("Nome é obrigatório para novo cliente!");
        return;
      }
      clientToUse = {
        id_client: `new_${Date.now()}`,
        name: newClientData.name,
        nif: "Não informado",
        endereco: "Não informado",
      };
    }
    if (!clientToUse) {
      toast.error("Selecione um cliente!");
      return;
    }

    try {
      const methodPayment = getFormaPagamento();
      const userId = getUserId();

      if (!userId) {
        toast.error("Erro: Usuário não identificado. Faça login novamente.");
        return;
      }

      let numeroFatura = await faturaRoutes.getProximoNumero();

      if (!numeroFatura) {
        console.warn("Servidor não respondeu, a usar fallback local");
        const today = new Date();
        const year = today.getFullYear();
        const month = today.getMonth() + 1;
        const key = `invoice-counter-${year}-${month}`;
        const current = parseInt(localStorage.getItem(key) || "0", 10);
        const next = current + 1;
        localStorage.setItem(key, next.toString());
        const monthFormatted = month.toString().padStart(2, "0");
        numeroFatura = `FR 000AB.${year}/${monthFormatted}${next.toString().padStart(5, "0")}`;
      }

      for (const item of cartItems) {
        const newQuantity = Number(item.product.quantity) - item.quantity;

        await productRoutes.updateProduct(item.product.id_product, {
          ...item.product,
          quantity: newQuantity.toString(),
          estado: newQuantity === 0 ? "VENDIDO" : "VENDENDO",
          category: item.product.category ?? "Sem categoria",
          created_at: new Date(item.product.created_at as any).toISOString() as any,
          updated_at: new Date().toISOString(),
          date_validate: item.product.date_validate as any,
          name_product: item.product.name_product,
          price: item.product.price,
        });

        await vendaRoutes.createVenda({
          name_product: item.product.name_product,
          category: item.product.category ?? "Sem categoria",
          methodPayment: methodPayment as any,
          date_validate: new Date(),
          price: item.product.price,
          quantity: String(item.quantity),
          estado: "VENDIDO" as any,
          date_venda: new Date(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          id: item.product.id_product,
          client_name: clientToUse?.name || "Consumidor Final",
          client_nif: clientToUse?.nif || "999999999",
          payment_details: {
            cache: paymentSplits.CACHE || 0,
            tpa: paymentSplits.TPA || 0,
            total: totalPaid,
          },
          id_user: userId,
        } as any);
      }

      const faturaData = generateFaturaData(
        clientToUse, 
        totalCartValue,
        numeroFatura
      );

      try {
        const agtDocumento: AgtDocumento = {
          nifEmitente: faturaData.empresa.nif,
          nifAdquirente: faturaData.cliente.nif || "999999999",
          numeroDocumento: faturaData.numero,
          dataEmissao: format(faturaData.dataEmissao, "yyyy-MM-dd HH:mm:ss"),
          tipoDocumento: "FT",
          itens: faturaData.itens.map((item) => ({
            codigo: item.codigo || "-",
            descricao: item.descricao,
            quantidade: item.quantidade,
            precoUnitario: item.precoUnitario,
            taxaIVA: item.taxaIVA || 14,
            total: item.total,
          })),
          totais: {
            baseTributavel: faturaData.totais.semImpostos,
            iva: faturaData.totais.impostos,
            total: faturaData.totais.totalPagar,
          },
          hashSoftware: "",
          qrCodeData: "",
        };

        const agtResponse = await submitDocumentoToAGT(agtDocumento);
        if (agtResponse.success && agtResponse.hashFiscal) {
          faturaData.hashFiscal = agtResponse.hashFiscal;
          faturaData.statusAGT = "ENVIADO";
        } else {
          faturaData.statusAGT = "ERRO";
          console.error("Falha ao enviar documento para AGT:", agtResponse.message);
        }
      } catch (error) {
        faturaData.statusAGT = "ERRO";
        console.error("AGT offline - fatura guardada localmente:", error);
      }

      try {
        await createFatura({
          numero: faturaData.numero,
          dataEmissao: faturaData.dataEmissao.toISOString(),
          cliente: { ...faturaData.cliente },
          empresa: { ...faturaData.empresa },
          itens: faturaData.itens.map((item) => ({
            codigo: item.codigo,
            descricao: item.descricao,
            quantidade: item.quantidade,
            precoUnitario: item.precoUnitario,
            desconto: item.desconto || 0,
            valor: item.valor,
            imposto: item.imposto,
            total: item.total,
            taxaIVA: item.taxaIVA || 14,
          })),
          totais: { ...faturaData.totais },
          formaPagamento: faturaData.formaPagamento,
          operador: faturaData.operador,
          operadorId: String(userId),
          hashFiscal: faturaData.hashFiscal,
          qrCodeData: faturaData.qrCodeData,
          statusAGT: faturaData.statusAGT || "PENDENTE",
        });
      } catch (error) {
        console.error("Erro ao criar fatura no backend", error);
      }

      setCurrentFaturaData(faturaData);

      queryClient.invalidateQueries({ queryKey: ["produtos-vendidos"] });
      queryClient.invalidateQueries({ queryKey: ["faturas", String(userId)] });

      setIsModalOpen(false);
      setVisualizerOpen(true);
      clearCart();
      setPaymentSplits({ CACHE: 0, TPA: 0 });
      setSelectedClient(null);
      setIsNewClient(false);
      setNewClientData({ name: "" });

      if (totalPaid > totalWithIVA) {
        const troco = totalPaid - totalWithIVA;
        toast.success(`Venda realizada! Troco: ${formatCurrency(troco)}`);
      } else {
        toast.success("Venda realizada com sucesso!");
      }
    } catch {
      toast.error("Erro ao finalizar venda!");
    }
  };

  const totalCartValue = cartItems.reduce(
    (sum, item) => sum + parseFloat(item.product.price || "0") * item.quantity,
    0,
  );

  const calculateDiscount = () => {
    if (!applyDiscount || discountValue <= 0) return 0;
    if (discountType === "PERCENTUAL") {
      return totalCartValue * (discountValue / 100);
    }
    return Math.min(discountValue, totalCartValue);
  };

  const discountAmount = calculateDiscount();
  const totalAfterDiscount = Math.max(0, totalCartValue - discountAmount);
  const totalCartWithIVA = totalAfterDiscount * 1.14;
  const totalPaid = (paymentSplits.CACHE || 0) + (paymentSplits.TPA || 0);

  const availableProducts = products
    ?.filter((p: IProduct) => Number(p.quantity) > 0)
    ?.filter((p: IProduct) => new Date(p.date_validate as any) >= new Date())
    ?.filter((p: IProduct) =>
      p?.name_product?.toLowerCase().includes(searchTerm?.toLowerCase()),
    );

  if (loadingProducts) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoaderCircle className="h-8 w-8 animate-spin text-violet-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      {/* ===== CAIXA STATUS ===== */}
      {caixaAberto ? (
        <Card className="border-2 border-green-300 bg-green-50 shadow-sm">
          <CardContent className="p-3 md:p-4">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-200 rounded-full">
                  <Unlock className="w-4 h-4 md:w-5 md:h-5 text-green-600" />
                </div>
                <div>
                  <span className="font-medium text-green-800 text-sm md:text-base">
                    Caixa Aberto
                  </span>
                  <span className="text-xs md:text-sm text-green-600 ml-2 hidden sm:inline">
                    — Pronto para vender
                  </span>
                </div>
              </div>
              <Button
                onClick={prepararFechamentoCaixa}
                variant="outline"
                size="sm"
                className="border-red-300 text-red-600 hover:bg-red-50 hover:text-red-700"
              >
                <Lock className="w-4 h-4 mr-2" />
                Fechar
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-2 border-yellow-300 bg-yellow-50 shadow-sm">
          <CardContent className="p-4 md:p-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 md:p-3 bg-yellow-200 rounded-full">
                  <Lock className="w-5 h-5 md:w-6 md:h-6 text-yellow-700" />
                </div>
                <div>
                  <h3 className="font-semibold text-yellow-800 text-sm md:text-base">
                    Caixa Fechado
                  </h3>
                  <p className="text-xs md:text-sm text-yellow-700">
                    Abra o caixa para começar a vender
                  </p>
                </div>
              </div>
              <Button
                onClick={() => setShowCaixaModal(true)}
                className="bg-yellow-600 hover:bg-yellow-700"
                size="sm"
              >
                <Banknote className="w-4 h-4 mr-2" />
                Abrir Caixa
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ===== HEADER ===== */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
            Vendas
          </h1>
          <p className="text-xs md:text-sm text-gray-600 mt-0.5">
            Adicione produtos ao carrinho e finalize a venda
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setHistoricoOpen(true)}
            className="border-violet-200 text-violet-600 hover:bg-violet-50"
          >
            <History className="w-4 h-4 mr-2" />
            Histórico
          </Button>
          {cartItems.length > 0 && caixaAberto && (
            <Button
              onClick={() => setIsModalOpen(true)}
              size="sm"
              className="bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-lg"
            >
              <ShoppingCart className="w-4 h-4 mr-2" />
              Finalizar ({cartItems.length})
            </Button>
          )}
        </div>
      </div>

      {/* ===== GRID PRINCIPAL ===== */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
        <div className="lg:col-span-2 space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Pesquisar produtos..."
              className="pl-10 border-0 shadow-sm bg-white"
            />
          </div>

          {/* Selecionar produto */}
          <Card className="border-0 shadow-sm">
            <CardContent className="p-3 md:p-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1">
                  <label className="text-xs md:text-sm font-medium text-gray-700 mb-1 block">
                    Produto
                  </label>
                  <Select
                    value={selectedProduct?.id_product || ""}
                    onValueChange={(value) => {
                      const product = products.find(
                        (p: IProduct) => p.id_product === value,
                      );
                      setSelectedProduct(product || null);
                    }}
                  >
                    <SelectTrigger className="h-9 md:h-10">
                      <SelectValue placeholder="Selecione um produto" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableProducts?.map((p: IProduct) => (
                        <SelectItem key={p.id_product} value={p.id_product}>
                          <div className="flex items-center justify-between w-full">
                            <span className="text-sm">{p.name_product}</span>
                            <span className="text-xs text-gray-500 ml-2">
                              {formatCurrency(parseFloat(p.price))} | Estoque:{" "}
                              {p.quantity}
                            </span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="w-28 md:w-32">
                  <label className="text-xs md:text-sm font-medium text-gray-700 mb-1 block">
                    Qtd
                  </label>
                  <div className="flex items-center gap-1 md:gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-8 w-8 md:h-10 md:w-10 p-0"
                      onClick={() =>
                        setProductQuantity(Math.max(1, productQuantity - 1))
                      }
                    >
                      <MinusCircle className="w-3 h-3 md:w-4 md:h-4" />
                    </Button>
                    <Input
                      type="number"
                      min={1}
                      max={
                        selectedProduct ? Number(selectedProduct.quantity) : 999
                      }
                      value={productQuantity}
                      onChange={(e) =>
                        setProductQuantity(
                          Math.max(1, Number(e.target.value) || 1),
                        )
                      }
                      className="w-12 md:w-16 text-center h-8 md:h-10"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-8 w-8 md:h-10 md:w-10 p-0"
                      onClick={() => {
                        if (selectedProduct) {
                          setProductQuantity(
                            Math.min(
                              productQuantity + 1,
                              Number(selectedProduct.quantity),
                            ),
                          );
                        }
                      }}
                    >
                      <PlusCircle className="w-3 h-3 md:w-4 md:h-4" />
                    </Button>
                  </div>
                </div>

                <div className="flex items-end">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setProductQuantity(1);
                      if (selectedProduct) addToCart(selectedProduct);
                    }}
                    className="h-7 text-xs"
                    disabled={
                      selectedProduct
                        ? cartItems.some(
                          (item) =>
                            item.product.id_product ===
                            selectedProduct.id_product,
                        )
                        : false
                    }
                  >
                    <ShoppingCart className="w-3 h-3 mr-1" />
                    {selectedProduct &&
                      cartItems.some(
                        (item) =>
                          item.product.id_product === selectedProduct.id_product,
                      )
                      ? "Adicionado"
                      : "Adicionar"}
                  </Button>
                </div>
              </div>

              {selectedProduct && (
                <div className="mt-3 text-xs md:text-sm text-gray-600 bg-gray-50 p-2 rounded">
                  <span className="font-medium">
                    {selectedProduct.name_product}
                  </span>
                  <span className="ml-3">
                    Preço: {formatCurrency(parseFloat(selectedProduct.price))}
                  </span>
                  <span className="ml-3">
                    Estoque: {selectedProduct.quantity}
                  </span>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Lista de produtos */}
          <Card className="border-0 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-gray-50">
                  <TableRow>
                    <TableHead className="text-xs font-semibold">
                      Produto
                    </TableHead>
                    <TableHead className="text-xs font-semibold">Qtd</TableHead>
                    <TableHead className="text-xs font-semibold">
                      Validade
                    </TableHead>
                    <TableHead className="text-xs font-semibold text-right">
                      Ações
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {availableProducts?.slice(0, 10).map((e: IProduct) => {
                    const isInCart = cartItems.some(
                      (item) => item.product.id_product === e.id_product,
                    );
                    const isExpired =
                      new Date(e.date_validate as any) < new Date();
                    return (
                      <TableRow key={e.id_product} className="hover:bg-gray-50">
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div className="p-1 bg-violet-100 rounded-lg hidden sm:block">
                              <Box className="w-3 h-3 md:w-4 md:h-4 text-violet-600" />
                            </div>
                            <span className="font-medium text-sm">
                              {e.name_product}
                            </span>
                            {isInCart && (
                              <Badge className="bg-green-100 text-green-700 border-0 text-[10px]">
                                No carrinho
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-xs">
                            {e.quantity}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1 text-xs text-gray-600">
                            <Calendar className="w-3 h-3" />
                            {new Date(
                              e.date_validate as any,
                            )?.toLocaleDateString("pt-PT")}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          {isExpired ? (
                            <Button
                              onClick={() => handleDeleteClick(e)}
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0 text-red-500 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2Icon className="w-3 h-3 md:w-4 md:h-4" />
                            </Button>
                          ) : (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedProduct(e);
                                setProductQuantity(1);
                                addToCart(e);
                              }}
                              className="h-7 text-xs"
                              disabled={isInCart}
                            >
                              <ShoppingCart className="w-3 h-3 mr-1" />
                              {isInCart ? "Adicionado" : "Adicionar"}
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </Card>
        </div>

        {/* ===== CARRINHO ===== */}
        <div className="lg:col-span-1">
          <Card className="border-0 shadow-sm sticky top-6">
            <CardHeader className="bg-gradient-to-r from-violet-600 to-purple-600 text-white p-3 md:p-4">
              <CardTitle className="flex items-center justify-between text-sm md:text-base">
                <span className="flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 md:w-5 md:h-5" />
                  Carrinho
                </span>
                <Badge
                  variant="secondary"
                  className="bg-white/20 text-white text-xs"
                >
                  {cartItems.length} itens
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-3 md:p-4 max-h-[400px] md:max-h-[500px] overflow-y-auto">
              {cartItems.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Archive className="w-10 h-10 md:w-12 md:h-12 mx-auto mb-3 text-gray-300" />
                  <p className="text-sm">Carrinho vazio</p>
                  <p className="text-xs">Adicione produtos para começar</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {cartItems.map((item) => (
                    <Card
                      key={item.product.id_product}
                      className="border border-gray-200"
                    >
                      <CardContent className="p-2 md:p-3">
                        <div className="flex items-start justify-between">
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm truncate">
                              {item.product.name_product}
                            </p>
                            <p className="text-xs text-gray-500">
                              {formatCurrency(parseFloat(item.product.price))} /
                              un
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              removeFromCart(item.product.id_product)
                            }
                            className="h-6 w-6 p-0 text-red-500 hover:text-red-700 hover:bg-red-50 flex-shrink-0"
                          >
                            <X className="w-3 h-3" />
                          </Button>
                        </div>
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center gap-1 md:gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-6 w-6 md:h-7 md:w-7 p-0"
                              onClick={() =>
                                updateCartQuantity(
                                  item.product.id_product,
                                  item.quantity - 1,
                                )
                              }
                            >
                              <MinusCircle className="w-3 h-3" />
                            </Button>
                            <span className="w-6 md:w-8 text-center font-medium text-sm">
                              {item.quantity}
                            </span>
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-6 w-6 md:h-7 md:w-7 p-0"
                              onClick={() =>
                                updateCartQuantity(
                                  item.product.id_product,
                                  item.quantity + 1,
                                )
                              }
                              disabled={
                                item.quantity >= Number(item.product.quantity)
                              }
                            >
                              <PlusCircle className="w-3 h-3" />
                            </Button>
                          </div>
                          <span className="font-semibold text-violet-600 text-xs md:text-sm">
                            {formatCurrency(
                              parseFloat(item.product.price) *
                              item.quantity *
                              1.14 -
                              (applyDiscount
                                ? parseFloat(item.product.price) *
                                item.quantity *
                                1.14 *
                                (discountValue / 100)
                                : 0),
                            )}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}

                  <div className="border-t pt-3 mt-3">
                    <div className="flex justify-between text-xs md:text-sm">
                      <span className="text-gray-600">Subtotal (sem IVA)</span>
                      <span className="font-medium">
                        {formatCurrency(totalCartValue)}
                      </span>
                    </div>
                    {applyDiscount && discountAmount > 0 && (
                      <div className="flex justify-between text-xs md:text-sm text-orange-600">
                        <span>
                          Desconto (
                          {discountType === "PERCENTUAL"
                            ? `${discountValue}%`
                            : formatCurrency(discountValue)}
                          )
                        </span>
                        <span>-{formatCurrency(discountAmount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-xs md:text-sm">
                      <span className="text-gray-600">IVA (14%)</span>
                      <span className="font-medium">
                        {formatCurrency(totalAfterDiscount * 0.14)}
                      </span>
                    </div>
                    <div className="flex justify-between font-semibold text-sm md:text-base mt-2 pt-2 border-t">
                      <span>Total a Pagar</span>
                      <span className="text-violet-600">
                        {formatCurrency(totalCartWithIVA)}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2 mt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={clearCart}
                      className="flex-1 text-red-600 hover:text-red-700 hover:bg-red-50 text-xs md:text-sm"
                    >
                      <X className="w-3 h-3 md:w-4 md:h-4 mr-1" />
                      Limpar
                    </Button>
                    <Button
                      onClick={() => setIsModalOpen(true)}
                      disabled={cartItems.length === 0 || !caixaAberto}
                      className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 text-xs md:text-sm"
                      size="sm"
                    >
                      <ArrowRight className="w-3 h-3 md:w-4 md:h-4 mr-1" />
                      Finalizar
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* ===== MODAL FINALIZAR VENDA ===== */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader className="bg-gradient-to-r from-violet-600 to-purple-600 text-white sticky top-0 z-10 p-4">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-base md:text-lg">
                  <ShoppingCart className="w-4 h-4 md:w-5 md:h-5" />
                  Finalizar Venda
                </CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsModalOpen(false)}
                  className="text-white hover:bg-white/20 h-8 w-8 p-0"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-4 md:p-6 space-y-4 md:space-y-6">
              {/* Cliente */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                  <Users className="w-4 h-4 text-violet-600" />
                  Cliente
                </label>
                {!isNewClient ? (
                  <Select
                    value={selectedClient?.id_client || ""}
                    onValueChange={(value) => {
                      if (value === "new") {
                        setIsNewClient(true);
                        setSelectedClient(null);
                      } else if (value === "999") {
                        setSelectedClient({
                          id_client: "999",
                          name: "Consumidor Final",
                          nif: "999999999",
                          endereco: "Não informado",
                        });
                      } else {
                        const client = clients.find(
                          (c: IClient) => c.id_client === value,
                        );
                        if (client) setSelectedClient(client);
                      }
                    }}
                  >
                    <SelectTrigger className="h-9 md:h-10">
                      <SelectValue placeholder="Selecione um cliente" />
                    </SelectTrigger>
                    <SelectContent>
                      <div className="p-2">
                        <Input
                          placeholder="Pesquisar cliente..."
                          value={customerSearch}
                          onChange={(e) => setCustomerSearch(e.target.value)}
                          className="mb-2 h-8"
                        />
                      </div>
                      {clients
                        .filter(
                          (c: IClient) =>
                            !customerSearch ||
                            c.name
                              .toLowerCase()
                              .includes(customerSearch.toLowerCase()) ||
                            (c.nif && c.nif.includes(customerSearch)),
                        )
                        .map((client: IClient) => (
                          <SelectItem
                            key={client.id_client}
                            value={client.id_client}
                          >
                            <div className="flex items-center gap-2">
                              <User className="w-4 h-4" />
                              <span className="text-sm">{client.name}</span>
                              {client.nif && (
                                <span className="text-xs text-gray-500">
                                  ({client.nif})
                                </span>
                              )}
                            </div>
                          </SelectItem>
                        ))}
                      <SelectItem
                        value="new"
                        className="text-violet-600 font-medium"
                      >
                        <div className="flex items-center gap-2">
                          <PlusCircle className="w-4 h-4" />
                          Novo Cliente
                        </div>
                      </SelectItem>
                      <SelectItem value="999">
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4" />
                          Consumidor Final{" "}
                          <span className="text-xs text-gray-500">
                            (999999999)
                          </span>
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                ) : (
                  <Card className="border border-violet-200 bg-violet-50">
                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium text-violet-800 text-sm">
                          Novo Cliente
                        </h4>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setIsNewClient(false);
                            setNewClientData({ name: "" });
                          }}
                          className="text-violet-600 h-8 w-8 p-0"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                      <div>
                        <label className="text-xs text-gray-600 mb-1 block">
                          Nome do Cliente *
                        </label>
                        <Input
                          value={newClientData.name}
                          onChange={(e) =>
                            setNewClientData((prev) => ({
                              ...prev,
                              name: e.target.value,
                            }))
                          }
                          placeholder="Nome completo"
                          className="h-9"
                        />
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>

              {/* Itens */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                  <Package className="w-4 h-4 text-violet-600" />
                  Itens
                </label>
                <div className="max-h-48 overflow-y-auto space-y-1">
                  {cartItems.map((item) => (
                    <div
                      key={item.product.id_product}
                      className="flex justify-between items-center border-b pb-1"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm">
                          {item.product.name_product}
                        </span>
                        <span className="text-xs text-gray-500">
                          x{item.quantity}
                        </span>
                      </div>
                      <span className="font-medium text-sm">
                        {formatCurrency(
                          parseFloat(item.product.price) *
                          item.quantity *
                          1.14,
                        )}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Desconto */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                  <BadgePercent className="w-4 h-4 text-orange-600" />
                  Desconto (Opcional)
                </label>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={applyDiscount}
                    onChange={(e) => {
                      setApplyDiscount(e.target.checked);
                      if (!e.target.checked) setDiscountValue(0);
                    }}
                    className="w-4 h-4"
                  />
                  <span className="text-sm">Aplicar desconto</span>
                </div>

                {applyDiscount && (
                  <div className="space-y-3 p-3 bg-orange-50 rounded-lg border border-orange-200">
                    <div className="flex gap-2">
                      <Button
                        variant={
                          discountType === "PERCENTUAL" ? "default" : "outline"
                        }
                        size="sm"
                        onClick={() => setDiscountType("PERCENTUAL")}
                        className={
                          discountType === "PERCENTUAL"
                            ? "bg-orange-600 hover:bg-orange-700"
                            : ""
                        }
                      >
                        %
                      </Button>
                      <Button
                        variant={
                          discountType === "VALOR" ? "default" : "outline"
                        }
                        size="sm"
                        onClick={() => setDiscountType("VALOR")}
                        className={
                          discountType === "VALOR"
                            ? "bg-orange-600 hover:bg-orange-700"
                            : ""
                        }
                      >
                        AOA
                      </Button>
                    </div>

                    <div>
                      <label className="text-xs text-gray-600 mb-1 block">
                        Justificativa do Desconto{" "}
                        {discountType === "PERCENTUAL" && discountValue > 5
                          ? "*"
                          : "(opcional)"}
                      </label>
                      <Input
                        value={discountReason}
                        onChange={(e) => setDiscountReason(e.target.value)}
                        placeholder="Ex: Cliente preferencial, produto próximo da validade..."
                        className="h-9"
                      />
                    </div>

                    <div className="relative">
                      <Input
                        type="text"
                        inputMode="decimal"
                        value={discountValue === 0 ? "" : discountValue.toString()}
                        onChange={(e) => {
                          const rawValue = e.target.value.replace(/[^\d.,]/g, "");
                          if (
                            rawValue === "" ||
                            rawValue === "." ||
                            rawValue === ","
                          ) {
                            setDiscountValue(0);
                            return;
                          }
                          const normalizedValue = rawValue.replace(/,/g, ".");
                          const parts = normalizedValue.split(".");
                          if (parts.length > 2) return;
                          if (parts[1] && parts[1].length > 2) {
                            parts[1] = parts[1].substring(0, 2);
                          }
                          const cleanValue = parts.join(".");
                          const numValue = parseFloat(cleanValue);
                          if (isNaN(numValue)) return;

                          if (discountType === "PERCENTUAL" && numValue > 100) {
                            toast.error(
                              "Desconto percentual não pode exceder 100%",
                            );
                            return;
                          }
                          if (
                            discountType === "VALOR" &&
                            numValue > totalCartValue
                          ) {
                            toast.error(
                              "Desconto não pode exceder o valor total",
                            );
                            return;
                          }
                          setDiscountValue(numValue);
                        }}
                        className="pl-10"
                        placeholder={
                          discountType === "PERCENTUAL"
                            ? "Ex: 10%"
                            : "Ex: 5000,00"
                        }
                      />
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-500">
                        {discountType === "PERCENTUAL" ? "%" : "AOA"}
                      </span>
                    </div>

                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Valor do desconto:</span>
                      <span className="font-medium text-orange-600">
                        {formatCurrency(discountAmount)}
                      </span>
                    </div>

                    <div className="text-xs text-gray-500">
                      Limite máximo:{" "}
                      {discountType === "PERCENTUAL"
                        ? `${user?.user?.role === "GERENTE" ||
                          user?.user?.role === "ADMINISTRADOR"
                          ? "50%"
                          : "10%"
                        }`
                        : formatCurrency(
                          user?.user?.role === "GERENTE" ||
                            user?.user?.role === "ADMINISTRADOR"
                            ? 50000
                            : 5000,
                        )}
                    </div>
                  </div>
                )}
              </div>

              {/* Pagamento */}
              <div className="space-y-3">
                <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-violet-600" />
                  Pagamento
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 border rounded-lg space-y-2">
                    <div className="flex items-center gap-2">
                      <Banknote className="w-5 h-5 text-green-600" />
                      <span className="font-medium text-sm">Numerário</span>
                    </div>
                    <Input
                      type="text"
                      inputMode="decimal"
                      value={
                        paymentSplits.CACHE === 0
                          ? ""
                          : paymentSplits.CACHE.toString()
                      }
                      onChange={(e) => {
                        const rawValue = e.target.value.replace(/[^\d.,]/g, "");
                        if (
                          rawValue === "" ||
                          rawValue === "." ||
                          rawValue === ","
                        ) {
                          setPaymentSplits((prev) => ({ ...prev, CACHE: 0 }));
                          return;
                        }
                        const normalizedValue = rawValue.replace(/,/g, ".");
                        const parts = normalizedValue.split(".");
                        if (parts.length > 2) return;
                        if (parts[1] && parts[1].length > 2) {
                          parts[1] = parts[1].substring(0, 2);
                        }
                        const cleanValue = parts.join(".");
                        const numValue = parseFloat(cleanValue);
                        if (isNaN(numValue)) return;
                        setPaymentSplits((prev) => ({
                          ...prev,
                          CACHE: numValue,
                        }));
                      }}
                      className="w-full h-9 text-right font-mono"
                      placeholder="0,00"
                    />
                  </div>

                  <div className="p-3 border rounded-lg space-y-2">
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-5 h-5 text-blue-600" />
                      <span className="font-medium text-sm">TPA</span>
                    </div>
                    <Input
                      type="text"
                      inputMode="decimal"
                      value={
                        paymentSplits.TPA === 0
                          ? ""
                          : paymentSplits.TPA.toString()
                      }
                      onChange={(e) => {
                        const rawValue = e.target.value.replace(/[^\d.,]/g, "");
                        if (
                          rawValue === "" ||
                          rawValue === "." ||
                          rawValue === ","
                        ) {
                          setPaymentSplits((prev) => ({ ...prev, TPA: 0 }));
                          return;
                        }
                        const normalizedValue = rawValue.replace(/,/g, ".");
                        const parts = normalizedValue.split(".");
                        if (parts.length > 2) return;
                        if (parts[1] && parts[1].length > 2) {
                          parts[1] = parts[1].substring(0, 2);
                        }
                        const cleanValue = parts.join(".");
                        const numValue = parseFloat(cleanValue);
                        if (isNaN(numValue)) return;
                        setPaymentSplits((prev) => ({ ...prev, TPA: numValue }));
                      }}
                      className="w-full h-9 text-right font-mono"
                      placeholder="0,00"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 p-3 bg-gray-50 rounded-lg">
                  <div>
                    <div className="text-xs text-gray-600">Pago</div>
                    <div className="font-semibold text-sm">
                      {formatCurrency(totalPaid)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-600">
                      {totalPaid >= totalCartWithIVA ? "Troco" : "Falta"}
                    </div>
                    <div
                      className={`font-semibold text-sm ${totalPaid >= totalCartWithIVA
                        ? "text-green-600"
                        : "text-red-600"
                        }`}
                    >
                      {totalPaid >= totalCartWithIVA
                        ? formatCurrency(totalPaid - totalCartWithIVA)
                        : formatCurrency(totalCartWithIVA - totalPaid)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-600">Total</div>
                    <div className="font-semibold text-sm text-violet-600">
                      {formatCurrency(totalCartWithIVA)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Resumo */}
              <Card className="bg-gradient-to-r from-gray-50 to-gray-100 border-0">
                <CardContent className="p-3 md:p-4">
                  <h3 className="font-medium text-sm mb-2 flex items-center gap-2">
                    <Receipt className="w-4 h-4 text-violet-600" />
                    Resumo
                  </h3>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Subtotal (sem IVA)</span>
                      <span className="font-medium">
                        {formatCurrency(totalCartValue)}
                      </span>
                    </div>
                    {applyDiscount && discountValue > 0 && (
                      <div className="flex justify-between text-orange-600">
                        <span className="flex items-center gap-1">
                          <BadgePercent className="w-3 h-3" />
                          Desconto (
                          {discountType === "PERCENTUAL"
                            ? `${discountValue}%`
                            : formatCurrency(discountValue)}
                          )
                        </span>
                        <span className="font-medium">
                          -{formatCurrency(discountAmount)}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-gray-600">Subtotal com desconto</span>
                      <span className="font-medium">
                        {formatCurrency(totalAfterDiscount)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">IVA (14%)</span>
                      <span className="font-medium">
                        {formatCurrency(totalAfterDiscount * 0.14)}
                      </span>
                    </div>
                    <div className="border-t pt-2 mt-2">
                      <div className="flex justify-between font-semibold">
                        <span>Total a Pagar</span>
                        <span className="text-violet-600">
                          {formatCurrency(totalCartWithIVA)}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="flex justify-end gap-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setIsModalOpen(false)}
                  size="sm"
                >
                  Cancelar
                </Button>
                <Button
                  className="bg-gradient-to-r from-green-600 to-emerald-600"
                  onClick={handleFinalizeSale}
                  disabled={
                    cartItems.length === 0 ||
                    (paymentSplits.CACHE === 0 && paymentSplits.TPA === 0) ||
                    totalPaid < totalCartWithIVA
                  }
                  size="sm"
                >
                  <Check className="w-4 h-4 mr-2" />
                  Emitir Fatura
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* ===== MODAIS ===== */}
      <ModalAberturaCaixa
        open={showCaixaModal}
        onClose={() => setShowCaixaModal(false)}
        onConfirm={handleAbrirCaixa}
        operador={user?.user?.name || "Operador"}
      />

      <Dialog open={historicoOpen} onOpenChange={setHistoricoOpen}>
        <DialogContent className="max-w-5xl min-h-[80vh] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl">
              <History className="w-5 h-5 text-violet-600" />
              Minhas Faturas
            </DialogTitle>
            <DialogDescription>
              Visualize o histórico de faturas emitidas
            </DialogDescription>
          </DialogHeader>
          <HistoricoFaturas
            operadorId={String(getUserId() ?? "")}
            operadorNome={user?.user?.name || "Operador"}
            onSelectFatura={(fatura) => {
              setCurrentFaturaData(fatura);
              setVisualizerOpen(true);
              setHistoricoOpen(false);
            }}
          />
        </DialogContent>
      </Dialog>

      {currentFaturaData && (
        <VisualizarFatura
          open={visualizerOpen}
          onClose={() => {
            setVisualizerOpen(false);
            setCurrentFaturaData(null);
          }}
          faturaData={currentFaturaData}
          onPrintComplete={() => toast.success("Fatura impressa!")}
        />
      )}

      {/* ===== FECHAR CAIXA ===== */}
      <Dialog open={showFecharCaixaModal} onOpenChange={setShowFecharCaixaModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-full bg-red-100 mb-4">
              <Lock className="w-4 h-4 text-red-600" />
            </div>
            <DialogTitle className="text-center text-xl">Fechar Caixa</DialogTitle>
            <DialogDescription className="text-center">
              Confirme o fechamento do caixa.
            </DialogDescription>
          </DialogHeader>

          <div className="flex items-start gap-2 p-3 bg-red-50 rounded-lg text-sm text-red-700">
            <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium">Atenção!</p>
              <p>
                Ao fechar o caixa, não será possível realizar mais vendas neste
                turno.
              </p>
            </div>
          </div>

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
                <span className="text-gray-500">Faturas Emitidas</span>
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
          </div>

          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setShowFecharCaixaModal(false)}>
              Cancelar
            </Button>
            <Button
              onClick={handleFecharCaixa}
              className="bg-red-600 hover:bg-red-700"
            >
              <Lock className="w-4 h-4 mr-2" />
              Confirmar
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {productToDelete && (
        <ConfirmDeleteModal
          open={deleteModalOpen}
          onClose={() => {
            setDeleteModalOpen(false);
            setProductToDelete(null);
          }}
          onConfirm={confirmDeleteProduct}
          product={productToDelete as any}
          userRole={user?.user?.role || "OPERADOR"}
          userName={user?.user?.name || "Operador"}
        />
      )}
    </div>
  );
};

export default Vendas;