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
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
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
  Archive,
  ArrowRight,
  BadgePercent,
  Copy,
  Unlock,
  AlertCircle,
  Calculator,
  Wallet,
} from "lucide-react";
import { useState, useRef, useEffect, useMemo } from "react";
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
import { emitirFatura, faturaRoutes } from "@/modules/services/api/fatura";
import { caixaRoutes } from "@/modules/services/api/caixa";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { armazemRoutes } from "@/modules/services/api/armazem";
import type { ArmazemResponse } from "@/modules/services/api/armazem";

/* ===================== TIPOS ===================== */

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

type IArmazem = ArmazemResponse;

/* ===================== HELPERS ===================== */

const formatCurrency = (value: number): string =>
  value?.toLocaleString("pt-PT", {
    style: "currency",
    currency: "AOA",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }) ?? "0,00 Kz";

const formatDate = (date: Date): string =>
  format(new Date(date), "dd/MM/yyyy - HH:mm", { locale: pt });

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

const ROTULOS_VIAS = [
  "ORIGINAL",
  "DUPLICADO",
  "TRIPLICADO",
  "QUADRUPLICADO",
  "QUINTUPLICADO",
] as const;

const round2 = (n: number) => Math.round(n * 100) / 100;

/**
 * Base URL da API.
 * Ajusta a variável de ambiente conforme o teu projeto.
 */
const API_BASE_URL =
  (import.meta as any)?.env?.VITE_API_URL ||
  (import.meta as any)?.env?.VITE_API_BASE_URL ||
  "http://localhost:3300";

/* ===================== MODAL VIAS ===================== */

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
          <DialogTitle className="text-center text-xl">Quantas vias?</DialogTitle>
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
              className={`flex flex-col items-center justify-center rounded-lg border-2 p-3 transition ${
                vias === n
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

/* ===================== VISUALIZAR FATURA ===================== */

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
      } catch {}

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

  const generateThermalPrintContent = (numVias: number) => {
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

    const renderVia = (tipo: string) => `
    <div class="page">
      <div class="via-label">${tipo}</div>

      <div class="header">
        <div class="company-name">${faturaData.empresa.nome}</div>
        <div class="company-line">
          ${faturaData.empresa.endereco}<br>
          <strong>NIF:</strong> ${faturaData.empresa.nif} &nbsp; <strong>Tel:</strong> ${faturaData.empresa.telefone}
        </div>
      </div>

      <div class="doc-header">
        <span class="doc-title">FACTURA / RECIBO</span>
        <span class="doc-num">${faturaData.numero}</span>
      </div>
      <div class="doc-date">
        ${format(faturaData.dataEmissao, "dd/MM/yyyy HH:mm")} &nbsp;|&nbsp; Op: ${faturaData.operador}
      </div>

      <div class="cliente-box">
        <div><strong>Cliente:</strong> ${faturaData.cliente.nome}</div>
        ${faturaData.cliente.nif ? `<div><strong>NIF:</strong> ${faturaData.cliente.nif}</div>` : ""}
      </div>

      <table class="items">
        <thead>
          <tr>
            <th class="col-desc">Descrição</th>
            <th class="col-qtd">Qtd</th>
            <th class="col-preco">Preço</th>
            <th class="col-iva">IVA</th>
            <th class="col-total">Total</th>
          </tr>
        </thead>
        <tbody>
          ${faturaData.itens
            .map(
              (item) => `
            <tr>
              <td class="desc">${item.descricao}</td>
              <td class="qtd">${item.quantidade}</td>
              <td class="preco">${formatCurrency(item.precoUnitario)}</td>
              <td class="iva">${item.taxaIVA ?? 14}%</td>
              <td class="total">${formatCurrency(item.total)}</td>
            </tr>
          `,
            )
            .join("")}
        </tbody>
      </table>

      <div class="totais-box">
        <div class="totais-row">
          <span>Incidência:</span>
          <span>${formatCurrency(incidencia)}</span>
        </div>
        <div class="totais-row">
          <span>Descontos:</span>
          <span>${formatCurrency(faturaData.totais.descontos ?? 0)}</span>
        </div>
        <div class="totais-row">
          <span>IVA (14%):</span>
          <span>${formatCurrency(iva)}</span>
        </div>
        <div class="totais-row total">
          <span>TOTAL (Kz):</span>
          <span>${formatCurrency(total)}</span>
        </div>
      </div>

      <div class="pgto-box">
        <div><strong>Pagamento:</strong> ${formaPagamentoLabel}</div>
        <div><strong>Valor:</strong> ${formatCurrency(total)}</div>
      </div>

      <div class="extenso">
        Recebemos a quantia de: <strong>${totalExtenso}</strong>
      </div>

      <div class="footer-legal">
        Documento processado por computador — Válido para efeitos fiscais.<br>
        Certificado nº ${faturaData.empresa.codigoEstabelecimento ?? "001"} — NIF ${faturaData.empresa.nif}<br>
        Não aceitamos devolução / troca após a emissão.
      </div>

      <div class="qr-box">
        ${qrCodeUrl ? `<img src="${qrCodeUrl}" alt="QR" class="qr-img" />` : ""}
        <div class="qr-label">Consulte a autenticidade em www.agt.minfin.gov.ao</div>
      </div>
    </div>
  `;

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
<meta name="viewport" content="width=80mm">
<title>Fatura ${faturaData.numero}</title>
<style>
  @page { size: 80mm auto; margin: 0; }
  *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }
  html, body {
    width: 80mm; background: #fff; color: #000;
    font-family: "Courier New", "Lucida Console", monospace;
    font-size: 10pt; line-height: 1.3;
    -webkit-print-color-adjust: exact; print-color-adjust: exact;
  }
  .page { width: 80mm; padding: 2mm 3mm 4mm; page-break-inside: avoid; break-inside: avoid; }
  .via-label {
    text-align: center; font-weight: 700; font-size: 11pt;
    letter-spacing: 2px; text-transform: uppercase;
    border-top: 2px solid #000; border-bottom: 2px solid #000;
    padding: 1mm 0; margin-bottom: 2mm;
  }
  .cut-line {
    text-align: center; font-size: 9pt; letter-spacing: 3px;
    margin: 4mm 0; page-break-after: always; break-after: page;
  }
  .header { text-align: center; margin-bottom: 2mm; }
  .company-name { font-size: 12pt; font-weight: 700; margin-bottom: 1mm; text-transform: uppercase; }
  .company-line { font-size: 8pt; line-height: 1.35; }
  .doc-header {
    display: flex; justify-content: space-between; align-items: center;
    font-size: 11pt; font-weight: 700;
    border-top: 1px dashed #000; border-bottom: 1px dashed #000;
    padding: 1mm 0; margin: 2mm 0 1mm;
  }
  .doc-num { font-size: 10pt; }
  .doc-title { font-size: 11pt; }
  .doc-date { text-align: center; font-size: 8pt; margin-bottom: 2mm; }
  .cliente-box {
    border: 1px dashed #000; padding: 1.5mm 2mm;
    margin-bottom: 2mm; font-size: 9pt; line-height: 1.35;
  }
  .cliente-box strong { font-weight: 700; }
  table.items { width: 100%; border-collapse: collapse; margin: 1.5mm 0; font-size: 8pt; }
  table.items thead th {
    font-weight: 700; text-align: center; padding: 1mm 0.3mm;
    border-top: 1px solid #000; border-bottom: 1px solid #000;
  }
  table.items thead .col-desc { width: 40%; text-align: left; padding-left: 1mm; }
  table.items thead .col-qtd  { width: 10%; }
  table.items thead .col-preco{ width: 20%; }
  table.items thead .col-iva  { width: 10%; }
  table.items thead .col-total{ width: 20%; }
  table.items tbody td { padding: 0.8mm 0.3mm; font-size: 8pt; vertical-align: top; }
  table.items tbody .desc { text-align: left; padding-left: 1mm; }
  table.items tbody .qtd  { text-align: center; }
  table.items tbody .preco{ text-align: right; }
  table.items tbody .iva  { text-align: center; }
  table.items tbody .total{ text-align: right; font-weight: 700; }
  .totais-box {
    border-top: 1px solid #000; border-bottom: 1px solid #000;
    padding: 1.5mm 0; margin: 2mm 0; font-size: 9pt;
  }
  .totais-row { display: flex; justify-content: space-between; padding: 0.4mm 0; }
  .totais-row.total {
    font-weight: 700; font-size: 12pt; margin-top: 1mm;
    padding-top: 1mm; border-top: 1px dashed #000;
  }
  .pgto-box { font-size: 9pt; padding: 1mm 0; margin: 1mm 0; }
  .pgto-box div { padding: 0.3mm 0; }
  .extenso {
    font-size: 8pt; font-style: italic; margin: 2mm 0;
    line-height: 1.35; padding: 1mm 0; border-bottom: 1px dashed #000;
  }
  .extenso strong { font-style: normal; font-weight: 700; }
  .footer-legal { font-size: 7.5pt; text-align: center; margin-top: 2mm; line-height: 1.4; }
  .qr-box { text-align: center; margin-top: 3mm; }
  .qr-img { width: 28mm; height: 28mm; image-rendering: pixelated; }
  .qr-label { font-size: 6.5pt; margin-top: 1mm; color: #333; }
  @media print {
    html, body { width: 80mm; }
    .page { padding: 1mm 2mm 3mm; }
    .via-label { border-top: 2px solid #000; border-bottom: 2px solid #000; }
  }
</style>
</head>
<body>
  ${viasHtml}
</body>
</html>`;
  };

  const renderFaturaBody = () => {
    const subtotal = faturaData.totais.semImpostos;
    const iva = faturaData.totais.impostos;
    const total = faturaData.totais.totalPagar;

    const formaPagamentoLabel =
      faturaData.formaPagamento === "CACHE"
        ? "Dinheiro"
        : faturaData.formaPagamento === "TPA"
          ? "Cartão"
          : faturaData.formaPagamento === "MISTO"
            ? "Misto"
            : faturaData.formaPagamento;

    return (
      <>
        <div className="header-preview">
          <div className="company-name-preview">{faturaData.empresa.nome}</div>
          <div className="company-line-preview">
            {faturaData.empresa.endereco}
            <br />
            <strong>NIF:</strong> {faturaData.empresa.nif} &nbsp;
            <strong>Tel:</strong> {faturaData.empresa.telefone}
          </div>
        </div>

        <div className="doc-header-preview">
          <span className="doc-title-preview">FACTURA / RECIBO</span>
          <span className="doc-num-preview">{faturaData.numero}</span>
        </div>
        <div className="doc-date-preview">
          {format(faturaData.dataEmissao, "dd/MM/yyyy HH:mm")} &nbsp;|&nbsp; Op:{" "}
          {faturaData.operador}
        </div>

        <div className="cliente-box-preview">
          <div>
            <strong>Cliente:</strong> {faturaData.cliente.nome}
          </div>
          {faturaData.cliente.nif && (
            <div>
              <strong>NIF:</strong> {faturaData.cliente.nif}
            </div>
          )}
        </div>

        <table className="items-preview">
          <thead>
            <tr>
              <th className="col-desc-preview">Descrição</th>
              <th className="col-qtd-preview">Qtd</th>
              <th className="col-preco-preview">Preço</th>
              <th className="col-iva-preview">IVA</th>
              <th className="col-total-preview">Total</th>
            </tr>
          </thead>
          <tbody>
            {faturaData.itens.map((item, idx) => (
              <tr key={idx}>
                <td className="desc-preview">{item.descricao}</td>
                <td className="qtd-preview">{item.quantidade}</td>
                <td className="preco-preview">
                  {formatCurrency(item.precoUnitario)}
                </td>
                <td className="iva-preview">{item.taxaIVA ?? 14}%</td>
                <td className="total-preview">{formatCurrency(item.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="totais-box-preview">
          <div className="totais-row-preview">
            <span>Incidência:</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>
          <div className="totais-row-preview">
            <span>Descontos:</span>
            <span>{formatCurrency(faturaData.totais.descontos ?? 0)}</span>
          </div>
          <div className="totais-row-preview">
            <span>IVA (14%):</span>
            <span>{formatCurrency(iva)}</span>
          </div>
          <div className="totais-row-preview total-preview">
            <span>TOTAL (Kz):</span>
            <span>{formatCurrency(total)}</span>
          </div>
        </div>

        <div className="pgto-box-preview">
          <div>
            <strong>Pagamento:</strong> {formaPagamentoLabel}
          </div>
          <div>
            <strong>Valor:</strong> {formatCurrency(total)}
          </div>
        </div>

        <div className="footer-legal-preview">
          Documento processado por computador — Válido para efeitos fiscais.
          <br />
          Certificado nº {faturaData.empresa.codigoEstabelecimento ?? "001"} —
          NIF {faturaData.empresa.nif}
          <br />
          Não aceitamos devolução / troca após a emissão.
        </div>

        {qrCodeUrl && (
          <div className="qr-box-preview">
            <img src={qrCodeUrl} alt="QR" className="qr-img-preview" />
            <div className="qr-label-preview">
              Consulte a autenticidade em www.agt.minfin.gov.ao
            </div>
          </div>
        )}
      </>
    );
  };

  const previewStyles = `
.header-preview { text-align: center; margin-bottom: 2mm; }
.company-name-preview { font-size: 12pt; font-weight: 700; margin-bottom: 1mm; text-transform: uppercase; }
.company-line-preview { font-size: 8pt; line-height: 1.35; }
.doc-header-preview {
  display: flex; justify-content: space-between; align-items: center;
  font-size: 11pt; font-weight: 700;
  border-top: 1px dashed #000; border-bottom: 1px dashed #000;
  padding: 1mm 0; margin: 2mm 0 1mm;
}
.doc-num-preview { font-size: 10pt; }
.doc-title-preview { font-size: 11pt; }
.doc-date-preview { text-align: center; font-size: 8pt; margin-bottom: 2mm; }
.cliente-box-preview {
  border: 1px dashed #000; padding: 1.5mm 2mm;
  margin-bottom: 2mm; font-size: 9pt; line-height: 1.35;
}
table.items-preview { width: 100%; border-collapse: collapse; margin: 1.5mm 0; font-size: 8pt; }
table.items-preview thead th {
  font-weight: 700; text-align: center; padding: 1mm 0.3mm;
  border-top: 1px solid #000; border-bottom: 1px solid #000;
}
.col-desc-preview { width: 40%; text-align: left; padding-left: 1mm; }
.col-qtd-preview  { width: 10%; }
.col-preco-preview{ width: 20%; }
.col-iva-preview  { width: 10%; }
.col-total-preview{ width: 20%; }
table.items-preview tbody td { padding: 0.8mm 0.3mm; font-size: 8pt; vertical-align: top; }
.desc-preview { text-align: left; padding-left: 1mm; }
.qtd-preview  { text-align: center; }
.preco-preview{ text-align: right; }
.iva-preview  { text-align: center; }
.total-preview{ text-align: right; font-weight: 700; }
.totais-box-preview {
  border-top: 1px solid #000; border-bottom: 1px solid #000;
  padding: 1.5mm 0; margin: 2mm 0; font-size: 9pt;
}
.totais-row-preview { display: flex; justify-content: space-between; padding: 0.4mm 0; }
.totais-row-preview.total-preview {
  font-weight: 700; font-size: 12pt; margin-top: 1mm; padding-top: 1mm;
  border-top: 1px dashed #000;
}
.pgto-box-preview { font-size: 9pt; padding: 1mm 0; margin: 1mm 0; }
.pgto-box-preview div { padding: 0.3mm 0; }
.footer-legal-preview {
  font-size: 7.5pt; text-align: center; margin-top: 2mm; line-height: 1.4;
}
.qr-box-preview { text-align: center; margin-top: 3mm; }
.qr-img-preview { width: 28mm; height: 28mm; image-rendering: pixelated; }
.qr-label-preview { font-size: 6.5pt; margin-top: 1mm; color: #333; }
`;

  return (
    <>
      <style>{previewStyles}</style>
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
                disabled={isPrinting || faturaData.statusAGT !== "ENVIADO"}
                title={
                  faturaData.statusAGT !== "ENVIADO"
                    ? "Só é possível imprimir após confirmação da AGT"
                    : "Imprimir"
                }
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

          {faturaData.statusAGT !== "ENVIADO" && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 mx-6 mt-4 flex items-start gap-2">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-red-700">
                <strong>Fatura não confirmada pela AGT</strong>
                <p>
                  Não imprima nem entregue ao cliente até que o estado seja
                  "Enviado".
                </p>
              </div>
            </div>
          )}

          <div className="flex justify-center p-6">
            <div
              ref={faturaRef}
              className="bg-white shadow-xl"
              style={{
                width: "80mm",
                minHeight: "148mm",
                padding: "2mm 3mm 4mm",
                fontFamily: '"Courier New", "Lucida Console", monospace',
                fontSize: "10pt",
                lineHeight: 1.3,
                color: "#000",
              }}
            >
              {renderFaturaBody()}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <ModalEscolhaVias
        open={viasModalOpen}
        onClose={() => setViasModalOpen(false)}
        onConfirm={(vias) => handlePrint(vias)}
        faturaNumero={faturaData.numero}
      />
    </>
  );
};

/* ===================== HISTÓRICO FATURAS ===================== */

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
                        {fatura.statusAGT === "ERRO" ? (
                          <Badge className="bg-red-100 text-red-700 border-0">
                            <AlertCircle className="w-3 h-3 mr-1" />
                            Erro AGT
                          </Badge>
                        ) : fatura.statusAGT === "PENDENTE" ? (
                          <Badge className="bg-orange-100 text-orange-700 border-0">
                            <LoaderCircle className="w-3 h-3 mr-1" />
                            Pendente AGT
                          </Badge>
                        ) : fatura.status === "EMITIDA" ? (
                          <Badge className="bg-blue-100 text-blue-700 border-0">
                            Emitida
                          </Badge>
                        ) : fatura.status === "PAGA" ? (
                          <Badge className="bg-green-100 text-green-700 border-0">
                            Paga
                          </Badge>
                        ) : (
                          <Badge className="bg-gray-100 text-gray-700 border-0">
                            {fatura.status || "—"}
                          </Badge>
                        )}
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
                            disabled={fatura.statusAGT !== "ENVIADO"}
                            title={
                              fatura.statusAGT !== "ENVIADO"
                                ? "Fatura não confirmada pela AGT — não pode ser reimpressa"
                                : "Reimprimir"
                            }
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

/* ===================== COMPONENTE PRINCIPAL ===================== */

export const Vendas = () => {
  const user = useAuthStore();
  const queryClient = useQueryClient();

  /* --- Resolve userId --- */
  const resolveUserId = (): string | null => {
    const authUserId = user?.user?.id_user;
    if (authUserId) return String(authUserId);

    const localStorageUserId = localStorage.getItem("userId");
    if (localStorageUserId) {
      try {
        const parsedUser = JSON.parse(localStorageUserId);
        if (parsedUser?.user?.id_user) return String(parsedUser.user.id_user);
        if (parsedUser?.user?.id) return String(parsedUser.user.id);
        if (parsedUser?.id_user) return String(parsedUser.id_user);
        if (parsedUser?.id) return String(parsedUser.id);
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
          if (id) return String(id);
        } catch {}
      }
    }
    return null;
  };

  const userId = resolveUserId();

  /* --- Estados --- */
  const [discountReason, setDiscountReason] = useState("");
  const [discountType, setDiscountType] = useState<"PERCENTUAL" | "VALOR">(
    "PERCENTUAL",
  );
  const [discountValue, setDiscountValue] = useState<number>(0);
  const [applyDiscount, setApplyDiscount] = useState(false);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<IProduct | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState<IClient | null>(null);
  const [selectedArmazem, setSelectedArmazem] = useState<IArmazem | null>(null);
  const [visualizerOpen, setVisualizerOpen] = useState(false);
  const [historicoOpen, setHistoricoOpen] = useState(false);

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [selectedProduct, setSelectedProduct] = useState<IProduct | null>(null);
  const [productQuantity, setProductQuantity] = useState<number>(1);

  const [paymentSplits, setPaymentSplits] = useState({ CACHE: 0, TPA: 0 });
  const [isNewClient, setIsNewClient] = useState(false);
  const [newClientData, setNewClientData] = useState({ name: "" });
  const [customerSearch, setCustomerSearch] = useState("");
  const [currentFaturaData, setCurrentFaturaData] =
    useState<FaturaData | null>(null);

  const [abrirCaixaOpen, setAbrirCaixaOpen] = useState(false);
  const [valorInicial, setValorInicial] = useState<string>("");
  const [observacaoCaixa, setObservacaoCaixa] = useState<string>("");

  /* --- Constantes de desconto --- */
  const MAX_DISCOUNT_PERCENT_OPERATOR = 10;
  const MAX_DISCOUNT_PERCENT_MANAGER = 50;
  const MAX_DISCOUNT_VALUE_OPERATOR = 5000;
  const MAX_DISCOUNT_VALUE_MANAGER = 50000;

  /* --- Queries --- */
  const { data: clients = [] } = useQuery({
    queryKey: ["clients"],
    queryFn: async () => await clientRoutes.getAll(),
  });

  const { data: products = [], isLoading: loadingProducts } = useQuery({
    queryKey: ["produtos-vendidos"],
    queryFn: async () => await productRoutes.getAll(),
  });

  /* --- Query: armazéns --- */
  const {
    data: armazens = [],
    isLoading: loadingArmazens,
    error: armazensError,
  } = useQuery<IArmazem[]>({
    queryKey: ["armazens"],
    queryFn: async () => await armazemRoutes.getAll(),
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });

  const {
    data: caixaAberta,
    isLoading: isLoadingCaixa,
    refetch: refetchCaixa,
  } = useQuery({
    queryKey: ["caixa-aberto", userId],
    queryFn: () => caixaRoutes.getAberto(String(userId)),
    enabled: !!userId,
  });

  const caixaAberto = caixaAberta?.status === "ABERTA";
  const caixa_id = caixaAberta?.id;

  /* --- armazem_id vem do selector --- */
  const armazem_id = selectedArmazem?.id ?? null;

  /* --- Pré-selecionar o primeiro armazém se só existir 1 --- */
  useEffect(() => {
    if (!selectedArmazem && (armazens as IArmazem[]).length === 1) {
      setSelectedArmazem((armazens as IArmazem[])[0]);
    }
  }, [armazens, selectedArmazem]);

  /* --- Mutation: Abrir caixa --- */
  const abrirCaixaMutation = useMutation({
    mutationFn: async (payload: {
      operador: string;
      operador_id: string;
      valorInicial: number;
      observacoes?: string;
    }) => {
      return caixaRoutes.abrir(payload);
    },
    onSuccess: (caixa) => {
      toast.success("Caixa aberta com sucesso!");
      setAbrirCaixaOpen(false);
      setValorInicial("");
      setObservacaoCaixa("");

      queryClient.setQueryData(["caixa-aberto", userId], caixa);
      queryClient.invalidateQueries({ queryKey: ["caixas"] });
    },
    onError: (err: any) => {
      console.error(err);
      toast.error(
        err?.response?.data?.message || "Não foi possível abrir a caixa.",
      );
    },
  });

  const handleAbrirCaixa = () => {
    if (!userId) {
      toast.error("Sessão expirada. Faça login novamente.");
      return;
    }

    const valor =
      valorInicial.trim() === ""
        ? 0
        : parseFloat(valorInicial.replace(",", "."));

    if (!Number.isFinite(valor) || valor < 0) {
      toast.error("Informe um valor inicial válido (≥ 0).");
      return;
    }

    abrirCaixaMutation.mutate({
      operador: user?.user?.name || "Sistema",
      operador_id: String(userId),
      valorInicial: valor,
      observacoes: observacaoCaixa.trim() || undefined,
    });
  };

  /* --- Cálculos derivados --- */
  const totalCartValue = useMemo(
    () =>
      round2(
        cartItems.reduce(
          (sum, item) =>
            sum + parseFloat(item.product.price || "0") * item.quantity,
          0,
        ),
      ),
    [cartItems],
  );

  const discountAmount = useMemo(() => {
    if (!applyDiscount || discountValue <= 0) return 0;
    if (discountType === "PERCENTUAL") {
      return round2(totalCartValue * (discountValue / 100));
    }
    return round2(Math.min(discountValue, totalCartValue));
  }, [applyDiscount, discountType, discountValue, totalCartValue]);

  const totalAfterDiscount = round2(
    Math.max(0, totalCartValue - discountAmount),
  );
  const totalCartWithIVA = round2(totalAfterDiscount * 1.14);
  const totalPaid = round2(
    (paymentSplits.CACHE || 0) + (paymentSplits.TPA || 0),
  );

  const availableProducts = useMemo(
    () =>
      products
        ?.filter((p: IProduct) => Number(p.quantity) > 0)
        ?.filter((p: IProduct) => new Date(p.date_validate as any) >= new Date())
        ?.filter((p: IProduct) =>
          p?.name_product?.toLowerCase().includes(searchTerm?.toLowerCase()),
        ) ?? [],
    [products, searchTerm],
  );

  /* --- Validações / acções --- */
  const checkDiscountLimits = () => {
    const userRole = user?.user?.role || "OPERADOR";
    const isManager = userRole === "GERENTE" || userRole === "ADMINISTRADOR";

    if (discountType === "PERCENTUAL") {
      const maxPercent = isManager
        ? MAX_DISCOUNT_PERCENT_MANAGER
        : MAX_DISCOUNT_PERCENT_OPERATOR;
      if (discountValue > maxPercent) {
        toast.error(
          `Desconto máximo permitido para ${userRole}: ${maxPercent}%`,
        );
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

  /* --- Finalizar venda --- */
  const handleFinalizeSale = async () => {
    if (!caixaAberto || !caixa_id) {
      toast.error("Abra o caixa antes de finalizar a venda.");
      setAbrirCaixaOpen(true);
      return;
    }

    // ✅ Validar armazém selecionado
    if (!armazem_id) {
      toast.error("Selecione um armazém antes de finalizar a venda.", {
        duration: 6000,
      });
      return;
    }

    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!userId || !uuidRegex.test(String(userId))) {
      toast.error("Sessão expirada. Faça login novamente.");
      return;
    }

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

    if (!paymentSplits.CACHE && !paymentSplits.TPA) {
      toast.error("Selecione pelo menos uma forma de pagamento!");
      return;
    }

    if (totalPaid < totalCartWithIVA - 0.01) {
      toast.error(
        `Valor pago insuficiente! Total: ${formatCurrency(
          totalCartWithIVA,
        )}, Pago: ${formatCurrency(totalPaid)}`,
      );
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

      const itensPayload = cartItems.map((item) => {
        const precoUnitario = parseFloat(item.product.price || "0");
        const valorBruto = precoUnitario * item.quantity;

        let descontoItem = 0;
        if (applyDiscount && discountValue > 0) {
          if (discountType === "PERCENTUAL") {
            descontoItem = valorBruto * (discountValue / 100);
          } else {
            const proporcao =
              totalCartValue > 0 ? valorBruto / totalCartValue : 0;
            descontoItem = discountValue * proporcao;
          }
        }

        return {
          codigo: item.product.id_product?.substring(0, 10) || "-",
          descricao: item.product.name_product || "Produto sem descrição",
          quantidade: item.quantity,
          precoUnitario,
          desconto: descontoItem,
          taxaIVA: 14,
        };
      });

      const empresa = EMPRESA_INFO;

      const resposta = await emitirFatura({
        dataEmissao: new Date().toISOString(),
        cliente: {
          nome: clientToUse.name,
          nif: clientToUse.nif,
          endereco: clientToUse.endereco,
          telefone: clientToUse.telefone,
          email: clientToUse.email,
          codigoCliente: clientToUse.id_client,
        },
        empresa: {
          nome: empresa.nome,
          nif: empresa.nif,
          endereco: empresa.endereco,
          telefone: empresa.telefone,
          email: empresa.email,
        },
        itens: itensPayload,
        formaPagamento: methodPayment,
        operador: user?.user?.name || "Sistema",
        operadorId: String(userId),
      });

      if (!resposta?.success || !resposta?.data) {
        toast.error(resposta?.message || "Erro ao emitir fatura.");
        return;
      }

      const faturaBackend = resposta.data;

      // Atualiza stock + cria venda
      for (const item of cartItems) {
        const newQuantity = Number(item.product.quantity) - item.quantity;

        await productRoutes.updateProduct(item.product.id_product, {
          quantity: newQuantity.toString(),
          estado: newQuantity === 0 ? "VENDIDO" : "VENDENDO",
          updated_at: new Date().toISOString(),
          category: item.product.category || "Sem categoria",
          created_at: item.product.created_at || new Date().toISOString(),
          price: item.product.price || "0",
          date_validate: item.product.date_validate ?? new Date(item.product.created_at ?? Date.now()), // 👈 manter a validade original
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
          id_user: userId!,
          caixa_id: caixa_id,
          armazem_id: armazem_id,           // ✅ vem do selector
          cliente_id: clientToUse.id_client, // ✅ id_client do Prisma
        } as any);
      }

      const faturaData: FaturaData = {
        id: faturaBackend.id_fatura,
        numero: faturaBackend.numero,
        dataEmissao: new Date(faturaBackend.dataEmissao),
        cliente: {
          nome: faturaBackend.clienteNome,
          nif: faturaBackend.clienteNIF,
          endereco: faturaBackend.clienteEndereco,
          telefone: faturaBackend.clienteTelefone,
          email: faturaBackend.clienteEmail,
          codigoCliente: faturaBackend.clienteCodigo,
        },
        empresa: {
          nome: faturaBackend.empresaNome,
          nif: faturaBackend.empresaNIF,
          endereco: faturaBackend.empresaEndereco,
          telefone: faturaBackend.empresaTelefone,
          email: faturaBackend.empresaEmail,
        },
        itens: faturaBackend.itens.map((i: any) => ({
          codigo: i.codigo,
          descricao: i.descricao,
          quantidade: i.quantidade,
          precoUnitario: i.precoUnitario,
          desconto: i.desconto,
          valor: i.precoUnitario * i.quantidade - i.desconto,
          imposto: i.impostos,
          total: i.total,
          taxaIVA: i.taxaIVA,
        })),
        totais: {
          semImpostos: faturaBackend.subtotal,
          impostos: faturaBackend.impostos,
          descontos: faturaBackend.descontos,
          totalPagar: faturaBackend.totalPagar,
        },
        formaPagamento: faturaBackend.formaPagamento,
        operador: faturaBackend.operador,
        hashFiscal: faturaBackend.hashFiscal,
        qrCodeData: faturaBackend.qrCodeData,
        status: "EMITIDA",
        statusAGT: "ENVIADO",
      };

      setCurrentFaturaData(faturaData);

      queryClient.invalidateQueries({ queryKey: ["produtos-vendidos"] });
      queryClient.invalidateQueries({ queryKey: ["faturas", String(userId)] });
      queryClient.invalidateQueries({ queryKey: ["caixa-aberto", userId] });
      if (caixaAberto) {
        queryClient.invalidateQueries({
          queryKey: ["caixa-resumo", caixa_id],
        });
      }
      queryClient.invalidateQueries({ queryKey: ["caixas"] });

      setIsModalOpen(false);
      setVisualizerOpen(true);
      clearCart();
      setPaymentSplits({ CACHE: 0, TPA: 0 });
      setSelectedClient(null);
      setSelectedArmazem(null);   // ✅ reset
      setIsNewClient(false);
      setNewClientData({ name: "" });

      if (totalPaid > totalCartWithIVA + 0.01) {
        const troco = totalPaid - totalCartWithIVA;
        toast.success(`Venda realizada! Troco: ${formatCurrency(troco)}`);
      } else {
        toast.success("Venda realizada com sucesso!");
      }
    } catch (err: any) {
      console.error("[venda] Erro ao emitir fatura:", err);
      toast.error(
        err?.response?.data?.message ||
          "Erro ao emitir fatura. Nada foi registado.",
        { duration: 8000 },
      );
    }
  };

  /* --- Render --- */
  if (loadingProducts) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoaderCircle className="h-8 w-8 animate-spin text-violet-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      {!caixaAberto && (
        <Card className="border-2 border-yellow-300 bg-yellow-50">
          <CardContent className="p-4 flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-yellow-200 rounded-full">
                <Lock className="w-5 h-5 text-yellow-700" />
              </div>
              <div>
                <h3 className="font-semibold text-yellow-800">Caixa Fechado</h3>
                <p className="text-xs text-yellow-700">
                  Abra o caixa para começar a vender
                </p>
              </div>
            </div>
            <Button
              onClick={() => setAbrirCaixaOpen(true)}
              className="bg-yellow-600 hover:bg-yellow-700"
              size="sm"
            >
              Abrir Caixa Agora
            </Button>
          </CardContent>
        </Card>
      )}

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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Pesquisar produtos..."
              className="pl-10 border-0 shadow-sm bg-white"
            />
          </div>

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
                                (applyDiscount && discountType === "PERCENTUAL"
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
                    {!caixaAberto ? (
                      <div className="flex-1 flex items-center justify-center text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-md px-2 py-2 text-center">
                        <Lock className="w-3 h-3 mr-1" />
                        Abra o caixa para vender
                      </div>
                    ) : (
                      <Button
                        onClick={() => setIsModalOpen(true)}
                        disabled={cartItems.length === 0}
                        className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 text-xs md:text-sm"
                        size="sm"
                      >
                        <ArrowRight className="w-3 h-3 md:w-4 md:h-4 mr-1" />
                        Finalizar
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Modal Finalizar Venda */}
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
              {/* Armazém (NOVO) */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                  <Box className="w-4 h-4 text-violet-600" />
                  Armazém <span className="text-red-500">*</span>
                </label>

                {loadingArmazens ? (
                  <div className="flex items-center gap-2 h-10 px-3 border rounded-md bg-gray-50 text-sm text-gray-500">
                    <LoaderCircle className="w-4 h-4 animate-spin" />
                    A carregar armazéns…
                  </div>
                ) : armazensError ? (
                  <div className="flex items-center gap-2 h-10 px-3 border border-red-200 rounded-md bg-red-50 text-sm text-red-700">
                    <AlertCircle className="w-4 h-4" />
                    Não foi possível carregar os armazéns.
                  </div>
                ) : (armazens as IArmazem[]).length === 0 ? (
                  <div className="flex items-center gap-2 h-10 px-3 border border-orange-200 rounded-md bg-orange-50 text-sm text-orange-700">
                    <AlertCircle className="w-4 h-4" />
                    Nenhum armazém configurado. Contacte o administrador.
                  </div>
                ) : (
                  <Select
                    value={selectedArmazem?.id || ""}
                    onValueChange={(value) => {
                      const armazem = (armazens as IArmazem[]).find(
                        (a) => a.id === value,
                      );
                      setSelectedArmazem(armazem || null);
                    }}
                  >
                    <SelectTrigger className="h-9 md:h-10">
                      <SelectValue placeholder="Selecione um armazém" />
                    </SelectTrigger>
                    <SelectContent>
                      {(armazens as IArmazem[]).map((a) => (
                        <SelectItem key={a.id} value={a.id}>
                          <div className="flex items-center gap-2">
                            <Box className="w-4 h-4 text-violet-600" />
                            <span className="text-sm">
                              {a.nome || a.name || a.descricao || a.id}
                            </span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}

                {selectedArmazem && (
                  <p className="text-xs text-gray-500">
                    Armazém selecionado:{" "}
                    <strong>
                      {selectedArmazem.nome ||
                        selectedArmazem.name ||
                        selectedArmazem.descricao ||
                        selectedArmazem.id}
                    </strong>
                  </p>
                )}
              </div>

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
                      if (!e.target.checked) {
                        setDiscountValue(0);
                        setDiscountReason("");
                      }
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
                        value={
                          discountValue === 0 ? "" : discountValue.toString()
                        }
                        onChange={(e) => {
                          const rawValue = e.target.value.replace(
                            /[^\d.,]/g,
                            "",
                          );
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
                        ? `${
                            user?.user?.role === "GERENTE" ||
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
                        const rawValue = e.target.value.replace(
                          /[^\d.,]/g,
                          "",
                        );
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
                        const rawValue = e.target.value.replace(
                          /[^\d.,]/g,
                          "",
                        );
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
                        setPaymentSplits((prev) => ({
                          ...prev,
                          TPA: numValue,
                        }));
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
                      {totalPaid >= totalCartWithIVA - 0.01
                        ? "Troco"
                        : "Falta"}
                    </div>
                    <div
                      className={`font-semibold text-sm ${
                        totalPaid >= totalCartWithIVA
                          ? "text-green-600"
                          : "text-red-600"
                      }`}
                    >
                      {totalPaid >= totalCartWithIVA - 0.01
                        ? formatCurrency(
                            Math.max(0, totalPaid - totalCartWithIVA),
                          )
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
                      <span className="text-gray-600">
                        Subtotal com desconto
                      </span>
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
                  onClick={async () => {
                    if (isSubmitting) return;
                    setIsSubmitting(true);
                    try {
                      await handleFinalizeSale();
                    } finally {
                      setIsSubmitting(false);
                    }
                  }}
                  disabled={
                    isSubmitting ||
                    cartItems.length === 0 ||
                    !armazem_id ||
                    (paymentSplits.CACHE === 0 && paymentSplits.TPA === 0) ||
                    totalPaid < totalCartWithIVA - 0.01
                  }
                  size="sm"
                >
                  {isSubmitting ? (
                    <LoaderCircle className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Check className="w-4 h-4 mr-2" />
                  )}
                  Emitir Fatura
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Histórico */}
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
            operadorId={String(userId ?? "")}
            operadorNome={user?.user?.name || "Operador"}
            onSelectFatura={(fatura) => {
              setCurrentFaturaData(fatura);
              setVisualizerOpen(true);
              setHistoricoOpen(false);
            }}
          />
        </DialogContent>
      </Dialog>

      {/* Visualizar fatura */}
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

      {/* Confirmar eliminação */}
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

      {/* Abrir caixa */}
      <Dialog
        open={abrirCaixaOpen}
        onOpenChange={(o) =>
          !abrirCaixaMutation.isPending && setAbrirCaixaOpen(o)
        }
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 mb-4">
              <Wallet className="w-6 h-6 text-amber-600" />
            </div>
            <DialogTitle className="text-center text-xl">Abrir Caixa</DialogTitle>
            <DialogDescription className="text-center">
              Informe o valor inicial em caixa para iniciar o turno.
              <br />
              Operador: <strong>{user?.user?.name || "Sistema"}</strong>
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div>
              <Label className="text-xs font-medium text-gray-600 flex items-center gap-1.5">
                <Calculator className="w-3.5 h-3.5" />
                Valor Inicial (AOA) *
              </Label>
              <div className="relative mt-1">
                <Banknote className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  type="text"
                  inputMode="decimal"
                  value={valorInicial}
                  onChange={(e) => {
                    const raw = e.target.value.replace(/[^\d.,]/g, "");
                    if (raw === "" || raw === "." || raw === ",") {
                      setValorInicial(raw);
                      return;
                    }
                    const normalized = raw.replace(/,/g, ".");
                    const parts = normalized.split(".");
                    if (parts.length > 2) return;
                    if (parts[1] && parts[1].length > 2) {
                      parts[1] = parts[1].substring(0, 2);
                    }
                    setValorInicial(parts.join("."));
                  }}
                  placeholder="0,00"
                  className="pl-10 font-mono text-right"
                  disabled={abrirCaixaMutation.isPending}
                  autoFocus
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Dinheiro físico existente no caixa neste momento.
              </p>
            </div>

            <div>
              <Label className="text-xs font-medium text-gray-600">
                Observação (opcional)
              </Label>
              <Textarea
                value={observacaoCaixa}
                onChange={(e) => setObservacaoCaixa(e.target.value)}
                placeholder="Ex: Turno da manhã, troco inicial..."
                rows={2}
                className="mt-1 resize-none"
                disabled={abrirCaixaMutation.isPending}
              />
            </div>

            <div className="rounded-lg bg-amber-50 border border-amber-100 p-3 text-xs text-amber-800 flex gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <div>
                O caixa ficará aberto até que seja fechado manualmente. Todas as
                vendas seguintes serão associadas a este turno.
              </div>
            </div>

            <div className="rounded-lg bg-gray-50 border border-gray-100 p-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Operador</span>
                <span className="font-medium">
                  {user?.user?.name || "Sistema"}
                </span>
              </div>
              <div className="flex justify-between mt-1">
                <span className="text-gray-500">Data/Hora</span>
                <span className="font-medium">
                  {new Date().toLocaleString("pt-PT")}
                </span>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              onClick={() => setAbrirCaixaOpen(false)}
              disabled={abrirCaixaMutation.isPending}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleAbrirCaixa}
              disabled={abrirCaixaMutation.isPending || !valorInicial}
              className="bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-700 hover:to-yellow-700 text-white"
            >
              {abrirCaixaMutation.isPending ? (
                <>
                  <LoaderCircle className="w-4 h-4 mr-2 animate-spin" />
                  A abrir...
                </>
              ) : (
                <>
                  <Unlock className="w-4 h-4 mr-2" />
                  Abrir Caixa
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Vendas;