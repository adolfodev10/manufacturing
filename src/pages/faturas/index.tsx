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
import { Card, CardContent } from "@/components/ui/card";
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
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { useAuthStore } from "@/modules/services/store/auth-store";
import {
  Printer,
  Search,
  Eye,
  FileText,
  Download,
  X,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Calendar,
  DollarSign,
  User,
  Phone,
  Mail,
  CreditCard,
  LoaderCircle,
  RefreshCw,
  Filter,
  AlertTriangle,
  ShieldAlert,
  FileMinusIcon,
  FileMinus,
} from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { format } from "date-fns";
import { pt } from "date-fns/locale";
import QRCode from "qrcode";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/modules/services/api/axios";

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

export interface FaturaData {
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
  formaPagamento: "MISTO" | "TPA" | "CACHE";
  operador: string;
  operadorId?: string;
  hashFiscal?: string;
  qrCodeData?: string;
  status: "EMITIDA" | "CANCELADA" | "PAGA";
  observacoes?: string;
  faturaOriginal?: string;
}

const ConfirmModal = ({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmText = "Confirmar",
  cancelText = "Cancelar",
  variant = "default",
  isLoading = false,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  variant?: "default" | "danger" | "success";
  isLoading?: boolean;
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case "danger":
        return {
          button: "bg-red-600 hover:bg-red-700",
          icon: <AlertTriangle className="w-6 h-6 text-red-600" />,
          bg: "bg-red-50",
        };
      case "success":
        return {
          button: "bg-green-600 hover:bg-green-700",
          icon: <CheckCircle2 className="w-6 h-6 text-green-600" />,
          bg: "bg-green-50",
        };
      default:
        return {
          button: "bg-violet-600 hover:bg-violet-700",
          icon: <AlertCircle className="w-6 h-6 text-violet-600" />,
          bg: "bg-violet-50",
        };
    }
  };

  const styles = getVariantStyles();

  return (
    <Dialog open={open} onOpenChange={isLoading ? undefined : onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div
            className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full ${styles.bg} mb-4`}
          >
            {styles.icon}
          </div>
          <DialogTitle className="text-center text-xl">{title}</DialogTitle>
          <DialogDescription className="text-center pt-2">
            {description}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex flex-col sm:flex-row gap-2 mt-4">
          <Button variant="outline" disabled={isLoading} onClick={onClose} className="flex-1">
            {cancelText}
          </Button>
          <Button
            onClick={() => {
              onConfirm();
            }}
            disabled={isLoading}
            className={`flex-1 ${styles.button}`}
          >
            {isLoading && <LoaderCircle className="w-4 h-4 mr-2 animate-spin" />}
            {confirmText}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};


const VisualizarFaturaModal = ({
  open,
  onClose,
  fatura,
  onPrintComplete,
}: {
  open: boolean;
  onClose: () => void;
  fatura: FaturaData | null;
  onPrintComplete?: () => void;
}) => {
  const faturaRef = useRef<HTMLDivElement>(null);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState<string>("");

  useEffect(() => {
    const generateQRCode = async () => {
      if (!fatura) return;

      try {
        const nifEmitente = fatura.empresa.nif;
        const nifCliente = fatura.cliente.nif || "999999999";
        const numeroFatura = fatura.numero;
        const dataEmissao = format(fatura.dataEmissao, "yyyy-MM-dd HH:mm:ss");
        const hashAGT = fatura.hashFiscal || "";
        const total = Math.round(fatura.totais.totalPagar * 100).toString();

        const dadosConcatenados = [
          fatura.empresa.nif,
          fatura.cliente.nif || "999999999",
          fatura.numero,
          dataEmissao,
          fatura.totais.totalPagar.toFixed(2),
          fatura.itens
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
          width: 200,
          margin: 2,
        });

        setQrCodeUrl(url);
      } catch (error) {
        console.error("Erro ao gerar QR Code:", error);
      }
    };

    generateQRCode();
  }, [fatura]);

  if (!fatura) return null;

  const formatCurrency = (value: number) => {
    return value.toLocaleString("pt-PT", {
      style: "currency",
      currency: "AOA",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const formatDate = (date: Date) => {
    return format(new Date(date), "dd/MM/yyyy - HH:mm", { locale: pt });
  };

  const generatePDF = async () => {
  if (!faturaRef.current) {
    toast.error("Fatura ainda não carregou. Tente novamente.");
    return;
  }

  setIsGeneratingPDF(true);

  try {
    await new Promise((r) => setTimeout(r, 300));

    const canvas = await html2canvas(faturaRef.current, {
      scale: 3,
      backgroundColor: "#ffffff",
      logging: false,
      useCORS: true,
    });

    if (!canvas.width || !canvas.height) {
      toast.error("Erro: fatura não renderizou");
      return;
    }

    const imgData = canvas.toDataURL("image/png", 1.0);

    // ✅ SOLUÇÃO: usar unit "pt" e calcular em POINTS
    // 1 mm = 2.834645 pt
    const MM_TO_PT = 2.834645;
    const pdfWidthPt = 80 * MM_TO_PT;             // 226.77 pt
    const pdfHeightPt = (canvas.height * pdfWidthPt) / canvas.width;

    // ✅ Cria o jsPDF com unit "pt" e format como array
    // A ORDEM IMPORTA: jsPDF lê o array como [largura, altura]
    // Se a largura < altura, tem que passar orientation: "portrait"
    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "pt",
      format: [pdfWidthPt, pdfHeightPt],
      compress: true,
    });

    // ✅ Adiciona a imagem preenchendo 100% da página
    pdf.addImage(imgData, "PNG", 0, 0, pdfWidthPt, pdfHeightPt);

    // ✅ Força o tamanho da página (alguns jsPDFs precisam disso)
    // @ts-ignore — a API existe mas não está nos types
    if (typeof pdf.setPageSize === "function") {
      // @ts-ignore
      pdf.setPageSize([pdfWidthPt, pdfHeightPt]);
    }

    // ✅ Salva
    pdf.save(`Fatura_${fatura.numero}.pdf`);
    toast.success("PDF gerado com sucesso!");
  } catch (err) {
    console.error("[generatePDF] Erro:", err);
    toast.error(err instanceof Error ? err.message : "Erro ao gerar PDF!");
  } finally {
    setIsGeneratingPDF(false);
  }
};

  const generateThermalPrintContent = () => {
    const qrCodeHtml = qrCodeUrl
      ? `<div style="text-align:center; margin:10px 0;">
        <img src="${qrCodeUrl}" style="width:120px; height:120px;" alt="QR Code" />
        <p style="font-size:8px;">QR Code Fiscal - AGT</p>
      </div>`
      : "";

    const hashFiscalHtml = fatura.hashFiscal
      ? `<div style="text-align:center; font-size:7px; word-break:break-all; margin:5px 0;">
        <strong>Hash:</strong> ${fatura.hashFiscal}
      </div>`
      : "";

    const itensHtml = fatura.itens.map((item) => {
      const descricao = item.descricao.length > 20
        ? item.descricao.substring(0, 18) + ".."
        : item.descricao;

      return `
      <tr>
        <td style="text-align:left; font-size:10px;">${descricao}</td>
        <td style="text-align:center; font-size:10px;">${item.quantidade}</td>
        <td style="text-align:right; font-size:10px;">${formatCurrency(item.precoUnitario)}</td>
        <td style="text-align:right; font-size:10px;">${formatCurrency(item.total)}</td>
      </tr>
    `;
    }).join("");


    const formaPagamentoLabel =
      fatura.formaPagamento === "CACHE"
        ? "Dinheiro"
        : fatura.formaPagamento === "TPA"
          ? "Cartão"
          : fatura.formaPagamento === "MISTO"
            ? "Misto"
            : fatura.formaPagamento;

    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Fatura - ${fatura.numero}</title>
  <style>
    @page {
      size: 80mm auto;
      margin: 0;
    }
    
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: 'Courier New', 'Consolas', monospace;
      font-size: 10pt;
      width: 80mm;
      padding: 2mm 3mm 4mm;
      background: white;
      color: #000;
    }
    
    .header {
      text-align: center;
      margin-bottom: 5mm;
      border-bottom: 1px dashed #000;
      padding-bottom: 3mm;
    }
    
    .company-name {
      font-size: 12px;
      font-weight: bold;
      text-transform: uppercase;
    }
    
    .company-info {
      font-size: 8px;
      line-height: 1.3;
    }
    
    .divider {
      border-top: 1px dashed #000;
      margin: 3mm 0;
    }
    
    .divider-double {
      border-top: 2px solid #000;
      margin: 3mm 0;
    }
    
    .section-title {
      font-weight: bold;
      font-size: 10px;
      text-align: center;
      margin: 3mm 0;
    }
    
    .info-row {
      display: flex;
      justify-content: space-between;
      font-size: 9px;
      margin: 1mm 0;
    }
    
    .label {
      font-weight: bold;
    }
    
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 3mm 0;
    }
    
    th {
      font-size: 8px;
      font-weight: bold;
      border-bottom: 1px solid #000;
      padding: 1mm 0;
      text-align: left;
    }
    
    td {
      font-size: 9px;
      padding: 1mm 0;
      border-bottom: 1px dotted #ccc;
    }
    
    .totals {
      margin: 3mm 0;
    }
    
    .total-row {
      display: flex;
      justify-content: space-between;
      font-size: 10px;
      margin: 1mm 0;
    }
    
    .total-final {
      font-size: 14px;
      font-weight: bold;
      margin-top: 2mm;
    }
    
    .footer {
      text-align: center;
      font-size: 8px;
      margin-top: 5mm;
      border-top: 1px dashed #000;
      padding-top: 3mm;
    }
    
    .agt-info {
      text-align: center;
      font-size: 7px;
      margin: 3mm 0;
      padding: 2mm;
      border: 1px solid #ccc;
    }
    
    @media print {
      body {
        width: 80mm;
        padding: 2mm;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
    }
  </style>
</head>
<body>
  <!-- CABEÇALHO -->
  <div class="header">
    <div class="company-name">${fatura.empresa.nome}</div>
    <div class="company-info">
      ${fatura.empresa.endereco}<br>
      Tel: ${fatura.empresa.telefone}<br>
      NIF: ${fatura.empresa.nif}
    </div>
  </div>

  <!-- TIPO DE DOCUMENTO -->
  <div class="section-title">FACTURA RECIBO</div>
  
  <div class="divider-double"></div>

  <!-- DADOS DA FATURA -->
  <div class="info-row">
    <span class="label">Fatura nº:</span>
    <span>${fatura.numero}</span>
  </div>
  <div class="info-row">
    <span class="label">Data:</span>
    <span>${formatDate(fatura.dataEmissao)}</span>
  </div>
  
  <div class="divider"></div>

  <!-- DADOS DO CLIENTE -->
  <div class="info-row">
    <span class="label">Cliente:</span>
    <span>${fatura.cliente.nome}</span>
  </div>
  ${fatura.cliente.nif ? `
  <div class="info-row">
    <span class="label">NIF:</span>
    <span>${fatura.cliente.nif}</span>
  </div>
  ` : ''}

  <div class="divider-double"></div>

  <!-- ITENS -->
  <table>
    <thead>
      <tr>
        <th style="width:40%;">Descrição</th>
        <th style="width:10%;text-align:center;">Qtd</th>
        <th style="width:25%;text-align:right;">Preço</th>
        <th style="width:25%;text-align:right;">Total</th>
      </tr>
    </thead>
    <tbody>
      ${itensHtml}
    </tbody>
  </table>

  <div class="divider-double"></div>

  <!-- TOTAIS -->
  <div class="totals">
    <div class="total-row">
      <span>Subtotal (sem IVA):</span>
      <span>${formatCurrency(fatura.totais.semImpostos)}</span>
    </div>
    <div class="total-row">
      <span>IVA (14%):</span>
      <span>${formatCurrency(fatura.totais.impostos)}</span>
    </div>
    <div class="total-row total-final">
      <span>TOTAL:</span>
      <span>${formatCurrency(fatura.totais.totalPagar)}</span>
    </div>
  </div>

  <div class="divider"></div>

  <!-- PAGAMENTO -->
  <div class="info-row">
    <span class="label">Pagamento:</span>
    <span>${formaPagamentoLabel}</span>
  </div>
  <div class="info-row">
    <span class="label">Operador:</span>
    <span>${fatura.operador}</span>
  </div>

  ${hashFiscalHtml}

  ${qrCodeUrl ? `
  <div class="divider"></div>
  <div style="text-align:center;">
    ${qrCodeHtml}
  </div>
  ` : ''}

  <!-- RODAPÉ -->
  <div class="footer">
    <div>Obrigado pela preferência!</div>
    <div>Volte sempre</div>
    <div style="margin-top:2mm; font-size:7px;">
      Documento processado por computador<br>
      Válido para efeitos fiscais
    </div>
  </div>

  <!-- ESPAÇO PARA CORTE -->
  <div style="height: 10mm;"></div>
</body>
</html>`;
  };

  const handlePrint = async () => {
    setIsPrinting(true);

    try {
      const printContent = generateThermalPrintContent();

      const iframe = document.createElement("iframe");
      iframe.style.position = "absolute";
      iframe.style.width = "0px";
      iframe.style.height = "0px";
      iframe.style.border = "none";
      document.body.appendChild(iframe);

      const iframeDoc = iframe.contentWindow?.document;
      if (iframeDoc) {
        iframeDoc.open();
        iframeDoc.write(printContent);
        iframeDoc.close();

        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();

        setTimeout(() => {
          document.body.removeChild(iframe);
          setIsPrinting(false);
          if (onPrintComplete) {
            onPrintComplete();
          }
          toast.success("Fatura enviada para impressão!");
        }, 1000);
      }
    } catch (error) {
      toast.error("Erro ao imprimir fatura!");
      setIsPrinting(false);
    }
  };

  const renderFaturaBody = () => {
    const subtotal = fatura.totais.semImpostos;
    const iva = fatura.totais.impostos;
    const total = fatura.totais.totalPagar;

    const formaPagamentoLabel =
      fatura.formaPagamento === "CACHE"
        ? "Dinheiro"
        : fatura.formaPagamento === "TPA"
          ? "Cartão"
          : fatura.formaPagamento === "MISTO"
            ? "Misto"
            : fatura.formaPagamento;

    return (
      <>
        <div className="header-preview">
          <div className="company-name-preview">{fatura.empresa.nome}</div>
          <div className="company-line-preview">
            {fatura.empresa.endereco}
            <br />
            <strong>NIF:</strong> {fatura.empresa.nif} &nbsp;
            <strong>Tel:</strong> {fatura.empresa.telefone}
          </div>
        </div>

        <div className="doc-header-preview">
          <span className="doc-title-preview">FACTURA / RECIBO</span>
          <span className="doc-num-preview">{fatura.numero}</span>
        </div>
        <div className="doc-date-preview">
          {format(fatura.dataEmissao, "dd/MM/yyyy HH:mm")} &nbsp;|&nbsp; Op:{" "}
          {fatura.operador}
        </div>

        <div className="cliente-box-preview">
          <div>
            <strong>Cliente:</strong> {fatura.cliente.nome}
          </div>
          {fatura.cliente.nif && (
            <div>
              <strong>NIF:</strong> {fatura.cliente.nif}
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
            {fatura.itens.map((item, idx) => (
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
            <span>{formatCurrency(fatura.totais.descontos ?? 0)}</span>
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
          Certificado nº {fatura.empresa.codigoEstabelecimento ?? "001"} —
          NIF {fatura.empresa.nif}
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

table.items-preview {
  width: 100%; border-collapse: collapse;
  margin: 1.5mm 0; font-size: 8pt;
}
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
                Fatura - {fatura.numero}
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
                onClick={handlePrint}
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

          <div className="flex justify-center p-6">
            <div
              ref={faturaRef}
              className="bg-white shadow-xl"
              style={{
                width: "80mm",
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
    </>
  );
};


const DetalhesFaturaModal = ({
  open,
  onClose,
  fatura,
}: {
  open: boolean;
  onClose: () => void;
  fatura: FaturaData | null;
}) => {
  if (!fatura) return null;

  const formatCurrency = (value: number) => {
    return value.toLocaleString("pt-PT", {
      style: "currency",
      currency: "AOA",
      minimumFractionDigits: 2,
    });
  };

  const formatDate = (date: Date) => {
    return format(new Date(date), "dd/MM/yyyy HH:mm", { locale: pt });
  };

  const isNotaCredito = fatura.numero.startsWith("NC ");

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            {isNotaCredito ? (
              <FileMinusIcon className="w-5 h-5 text-violet-600" />
            ) : (
              <FileText className="w-5 h-5 text-violet-600" />
            )}
            {isNotaCredito ? "Nota de Crédito" : "Detalhes da Fatura"} -{" "}
            {fatura.numero}
          </DialogTitle>
          <DialogDescription>
            {isNotaCredito
              ? "Documento de anulação/correção fiscal"
              : "Visualização completa dos detalhes da fatura eletrônica"}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          {fatura.faturaOriginal && (
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
              <p className="text-xs text-orange-700">
                <strong>Referência:</strong> Anula a fatura{" "}
                {fatura.faturaOriginal}
              </p>
            </div>
          )}
          <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
            <div>
              <p className="text-xs text-gray-500">Status</p>
              <Badge
                className={`mt-1 ${isNotaCredito
                  ? "bg-orange-100 text-orange-700"
                  : fatura.status === "EMITIDA"
                    ? "bg-blue-100 text-blue-700"
                    : fatura.status === "PAGA"
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  } border-0`}
              >
                {isNotaCredito
                  ? "Nota de Crédito"
                  : fatura.status === "EMITIDA"
                    ? "Emitida"
                    : fatura.status === "PAGA"
                      ? "Paga"
                      : "Cancelada"}
              </Badge>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500">Data de Emissão</p>
              <p className="text-sm font-medium">
                {formatDate(fatura.dataEmissao)}
              </p>
            </div>
          </div>

          <div className="border rounded-lg p-4">
            <h3 className="font-semibold flex items-center gap-2 mb-3">
              <User className="w-4 h-4 text-violet-600" />
              Dados do Cliente
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium">{fatura.cliente.nome}</p>
                {fatura.cliente.nif && (
                  <p className="text-xs text-gray-500">
                    NIF: {fatura.cliente.nif}
                  </p>
                )}
              </div>
              <div>
                {fatura.cliente.telefone && (
                  <p className="text-xs text-gray-500 flex items-center gap-1">
                    <Phone className="w-3 h-3" />
                    {fatura.cliente.telefone}
                  </p>
                )}
                {fatura.cliente.email && (
                  <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                    <Mail className="w-3 h-3" />
                    {fatura.cliente.email}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader className="bg-gray-50">
                <TableRow>
                  <TableHead className="text-xs">Produto</TableHead>
                  <TableHead className="text-xs text-center">Qtd</TableHead>
                  <TableHead className="text-xs text-right">
                    Preço Unit
                  </TableHead>
                  <TableHead className="text-xs text-right">Subtotal</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {fatura.itens.map((item, index) => (
                  <TableRow key={index}>
                    <TableCell className="text-sm">{item.descricao}</TableCell>
                    <TableCell className="text-sm text-center">
                      {item.quantidade}
                    </TableCell>
                    <TableCell className="text-sm text-right">
                      {formatCurrency(item.precoUnitario)}
                    </TableCell>
                    <TableCell className="text-sm text-right">
                      {formatCurrency(item.valor)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div
            className={`border rounded-lg p-4 ${isNotaCredito ? "bg-orange-50" : "bg-gray-50"}`}
          >
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Subtotal</span>
                <span
                  className={
                    isNotaCredito && fatura.totais.semImpostos < 0
                      ? "text-red-600"
                      : ""
                  }
                >
                  {formatCurrency(fatura.totais.semImpostos)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span>IVA (14%)</span>
                <span
                  className={
                    isNotaCredito && fatura.totais.impostos < 0
                      ? "text-red-600"
                      : ""
                  }
                >
                  {formatCurrency(fatura.totais.impostos)}
                </span>
              </div>
              <div className="border-t pt-2 mt-2">
                <div className="flex justify-between font-bold text-lg">
                  <span>Total</span>
                  <span
                    className={
                      isNotaCredito ? "text-red-600" : "text-violet-600"
                    }
                  >
                    {formatCurrency(fatura.totais.totalPagar)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={onClose}>
              Fechar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};


export const Faturas = () => {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("todos");
  const [filterDate, setFilterDate] = useState<string>("");
  const [selectedFatura, setSelectedFatura] = useState<FaturaData | null>(null);
  const [visualizerOpen, setVisualizerOpen] = useState(false);
  const [detalhesOpen, setDetalhesOpen] = useState(false);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [faturaParaCancelar, setFaturaParaCancelar] =
    useState<FaturaData | null>(null);

  const userRole = user?.role?.toUpperCase();
  const isAdmin =
    userRole === "ADMIN" ||
    userRole === "ADMINISTRADOR" ||
    userRole === "GERENTE";
  const isOperator = userRole === "OPERADOR" || userRole === "OPERADOR_CAIXA";
  const hasAccess = isAdmin || isOperator;


  const { data: faturas = [], isLoading, refetch } = useQuery<FaturaData[]>({
    queryKey: ["faturas"],
    queryFn: async () => {
      const response = await api.get("/fatura/getAll");
      const rawFaturas: any[] = Array.isArray(response.data?.data)
        ? response.data.data
        : Array.isArray(response.data)
          ? response.data
          : [];

      return rawFaturas.map((f): FaturaData => ({
        id: f.id_fatura ?? f.id,
        numero: f.numero,
        dataEmissao: new Date(f.dataEmissao),
        dataVencimento: f.dataVencimento ? new Date(f.dataVencimento) : undefined,

        cliente: {
          nome: f.clienteNome ?? f.cliente?.nome ?? "Consumidor Final",
          nif: f.clienteNIF ?? f.cliente?.nif,
          endereco: f.clienteEndereco ?? f.cliente?.endereco,
          telefone: f.clienteTelefone ?? f.cliente?.telefone,
          email: f.clienteEmail ?? f.cliente?.email,
          codigoCliente: f.clienteCodigo ?? f.cliente?.codigoCliente,
        },

        empresa: {
          nome: f.empresaNome ?? "EKO - COMÉRCIO GERAL (SU), LDA",
          nif: f.empresaNIF ?? "5003862524",
          endereco: f.empresaEndereco ?? "",
          telefone: f.empresaTelefone ?? "",
          email: f.empresaEmail,
        },

        itens: (f.itens ?? []).map((item: any) => ({
          codigo: item.codigo,
          descricao: item.descricao,
          quantidade: item.quantidade,
          precoUnitario: item.precoUnitario,
          desconto: item.desconto ?? 0,
          valor: item.total - (item.impostos ?? 0),
          imposto: item.impostos ?? 0,
          total: item.total,
          taxaIVA: item.taxaIVA ?? 14,
        })),

        totais: {
          semImpostos: f.subtotal ?? 0,
          impostos: f.impostos ?? 0,
          descontos: f.descontos ?? 0,
          totalPagar: f.totalPagar ?? 0,
        },

        formaPagamento: (f.formaPagamento ?? "CACHE") as "MISTO" | "TPA" | "CACHE",
        operador: f.operador,
        operadorId: f.operadorId,
        hashFiscal: f.hashFiscal,
        qrCodeData: f.qrCodeData,
        status: (f.status ?? "EMITIDA") as "EMITIDA" | "CANCELADA" | "PAGA",
        observacoes: f.observacoes,
      }));
    },
    staleTime: 1000 * 30,
  });
  const getFaturasVisiveis = (): FaturaData[] => {
    if (isAdmin) return faturas;
    const userId = user?.id_user;
    if (!userId) return [];

    return faturas.filter((f) => (f.operadorId && f.operadorId === userId)
      || (!f.operadorId && f.operador === user?.name));
  };

  const cancelarFaturaMutation = useMutation({
    mutationFn: async (faturaId: string) => {
      const response = await api.post("/fatura/cancelar", {
        faturaId,
        motivo: "Cancelamento solicitado pelo administrador",
      });
      return response.data;
    },
    onSuccess: (data) => {
      toast.success(`Fatura cancelada. Nota de Crédito ${data.numero} emitida.`);
      queryClient.invalidateQueries({ queryKey: ["faturas"] });
      queryClient.invalidateQueries({ queryKey: ["produtos-vendidos"] });
      setFaturaParaCancelar(null);
      setConfirmModalOpen(false);
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Erro ao cancelar fatura");
    },
  });

  const executeCancelamento = () => {
    if (!faturaParaCancelar?.id) return;
    cancelarFaturaMutation.mutate(faturaParaCancelar.id);
  };

  const handleCancelarFatura = (fatura: FaturaData) => {
    if (!isAdmin) {
      toast.error("Apenas administradores podem cancelar faturas!");
      return;
    }

    if (fatura.numero.startsWith("NC ")) {
      toast.error("Não é possível cancelar uma nota de crédito!");
      return;
    }

    if (fatura.status === "CANCELADA") {
      toast.error("Esta fatura já está cancelada!");
      return;
    }
    if (fatura.status === "PAGA") {
      toast.error("Não é possível cancelar uma fatura já paga!");
      return;
    }
    setFaturaParaCancelar(fatura);
    setConfirmModalOpen(true);
  };

  const formatCurrency = (value: number) => {
    return value.toLocaleString("pt-PT", {
      style: "currency",
      currency: "AOA",
      minimumFractionDigits: 2,
    });
  };

  const formatDate = (date: Date) => {
    return format(new Date(date), "dd/MM/yyyy HH:mm", { locale: pt });
  };

  const getStatusBadge = (fatura: FaturaData) => {
    if (fatura.numero.startsWith("NC ")) {
      return (
        <Badge className="bg-yellow-100 text-yellow-700 border-0">
          <FileMinus className="w-3 h-3 mr-1" />
          Nota de Crédito
        </Badge>
      );
    }

    switch (fatura.status) {
      case "EMITIDA":
        return (
          <Badge className="bg-blue-100 text-blue-700 border-0">Emitida</Badge>
        );
      case "PAGA":
        return (
          <Badge className="bg-green-100 text-green-700 border-0">Paga</Badge>
        );
      case "CANCELADA":
        return (
          <Badge className="bg-red-100 text-red-700 border-0">Cancelada</Badge>
        );
      default:
        return (
          <Badge className="bg-gray-100 text-gray-700 border-0">
            {fatura.status}
          </Badge>
        );
    }
  };

  const faturasVisiveis = getFaturasVisiveis();

  const filteredFaturas = faturasVisiveis.filter((fatura) => {

    const matchesSearch =
      fatura.numero.toLowerCase().includes(searchTerm.toLowerCase()) ||
      fatura.cliente.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (fatura.cliente.nif && fatura.cliente.nif.includes(searchTerm)) ||
      (fatura.faturaOriginal &&
        fatura.faturaOriginal.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus =
      filterStatus === "todos" ||
      (filterStatus === "NC" && fatura.numero.startsWith("NC ")) ||
      (filterStatus !== "NC" && fatura.status === filterStatus);

    let matchesDate = true;
    if (filterDate) {
      const faturaDate = format(new Date(fatura.dataEmissao), "yyyy-MM-dd");
      matchesDate = faturaDate === filterDate;
    }
    return matchesSearch && matchesStatus && matchesDate;
  });

  const totalFaturas = filteredFaturas.length;
  const totalValor = filteredFaturas.reduce(
    (sum, f) => sum + f.totais.totalPagar,
    0,
  );
  const totalEmitidas = filteredFaturas.filter(
    (f) => f.status === "EMITIDA",
  ).length;
  const totalPagas = filteredFaturas.filter((f) => f.status === "PAGA").length;
  const totalNotasCredito = filteredFaturas.filter((f) =>
    f.numero.startsWith("NC "),
  ).length;

  if (!hasAccess) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-200px)]">
        <Card className="max-w-md w-full">
          <CardContent className="p-8 text-center">
            <div className="inline-flex p-4 bg-red-100 rounded-full mb-4">
              <ShieldAlert className="w-12 h-12 text-red-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Acesso Restrito
            </h3>
            <p className="text-sm text-gray-500 mb-4">
              Esta página é exclusiva para operadores e administradores. Você
              não tem permissão para acessar este conteúdo.
            </p>
            <Button variant="outline" onClick={() => window.history.back()}>
              Voltar
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoaderCircle className="h-8 w-8 animate-spin text-violet-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
            {isAdmin ? "Gestão de Faturas" : "Minhas Faturas"}
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            {isAdmin
              ? "Gerencie, visualize e imprima todas as faturas emitidas"
              : "Visualize e imprima as faturas do seu turno"}
          </p>
          {isOperator && (
            <div className="mt-2">
              <Badge className="bg-violet-100 text-violet-700 border-0">
                <User className="w-3 h-3 mr-1" />
                Operador: {user?.name || user?.email}
              </Badge>
            </div>
          )}
        </div>
        <Button
          onClick={() => refetch()}
          variant="outline"
          className="border-violet-200 text-violet-600 hover:bg-violet-50"
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Atualizar
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card className="border-0 shadow-lg bg-gradient-to-r from-blue-500 to-blue-600 text-white">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-white/80">
                  {isAdmin ? "Total de Faturas" : "Minhas Faturas"}
                </p>
                <p className="text-2xl font-bold">{totalFaturas}</p>
              </div>
              <FileText className="w-8 h-8 text-white/60" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-lg bg-gradient-to-r from-green-500 to-green-600 text-white">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-white/80">Valor Total</p>
                <p className="text-2xl font-bold">
                  {totalValor.toLocaleString("pt-PT", {
                    style: "currency",
                    currency: "AOA",
                    maximumFractionDigits: 0,
                  })}
                </p>
              </div>
              <DollarSign className="w-8 h-8 text-white/60" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-lg bg-gradient-to-r from-blue-400 to-blue-500 text-white">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-white/80">Emitidas</p>
                <p className="text-2xl font-bold">{totalEmitidas}</p>
              </div>
              <FileText className="w-8 h-8 text-white/60" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-lg bg-gradient-to-r from-orange-400 to-orange-500 text-white">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-white/80">Notas de Crédito</p>
                <p className="text-2xl font-bold">{totalNotasCredito}</p>
              </div>
              <FileMinus className="w-8 h-8 text-white/60" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-lg bg-gradient-to-r from-green-400 to-green-500 text-white">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-white/80">Pagas</p>
                <p className="text-2xl font-bold">{totalPagas}</p>
              </div>
              <CheckCircle2 className="w-8 h-8 text-white/60" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-0 shadow-lg">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Pesquisar por número, cliente ou NIF..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-[180px]">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos</SelectItem>
                <SelectItem value="EMITIDA">Emitidas</SelectItem>
                <SelectItem value="PAGA">Pagas</SelectItem>
                <SelectItem value="CANCELADA">Canceladas</SelectItem>
                <SelectItem value="NC">Notas de Crédito</SelectItem>
              </SelectContent>
            </Select>
            <Input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="w-[200px]"
              placeholder="Data de emissão"
            />
            {filterDate && (
              <Button
                variant="ghost"
                onClick={() => setFilterDate("")}
                className="text-gray-500"
              >
                <X className="w-4 h-4 mr-2" />
                Limpar data
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-lg overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-gray-50">
                <TableRow>
                  <TableHead className="text-xs font-semibold text-gray-600">
                    Nº Fatura
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600">
                    Data
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600">
                    Cliente
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600">
                    NIF
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600 text-right">
                    Total
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600">
                    Forma Pagamento
                  </TableHead>
                  {isAdmin && (
                    <TableHead className="text-xs font-semibold text-gray-600">
                      Operador
                    </TableHead>
                  )}
                  <TableHead className="text-xs font-semibold text-gray-600">
                    Status
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600 text-right">
                    Ações
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredFaturas.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={isAdmin ? 9 : 8}
                      className="text-center py-12"
                    >
                      <div className="flex flex-col items-center gap-2">
                        <FileText className="w-12 h-12 text-gray-300" />
                        <p className="text-gray-500">
                          {isOperator
                            ? "Nenhuma fatura encontrada no seu turno"
                            : "Nenhuma fatura encontrada"}
                        </p>
                        <p className="text-sm text-gray-400">
                          Tente ajustar os filtros de pesquisa
                        </p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredFaturas.map((fatura) => {
                    const isNotaCredito = fatura.numero.startsWith("NC ");
                    const formaPagamentoLabel = {
                      CACHE: "Dinheiro",
                      TPA: "Cartão",
                      MISTO: "Misto",
                    }[fatura.formaPagamento] ?? fatura.formaPagamento;

                    return (
                      <TableRow
                        key={fatura.id || fatura.numero}
                        className={`hover:bg-gray-50 ${isNotaCredito ? "bg-orange-50/30" : ""}`}
                      >
                        <TableCell className="font-mono font-medium text-sm">
                          <div className="flex items-center gap-1">
                            {isNotaCredito && (
                              <FileMinus className="w-3 h-3 text-orange-500" />
                            )}
                            {fatura.numero}
                          </div>
                          {fatura.faturaOriginal && (
                            <div className="text-[10px] text-gray-400 mt-0.5">
                              Ref: {fatura.faturaOriginal}
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="text-sm whitespace-nowrap">
                          <div className="flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-gray-400" />
                            {formatDate(fatura.dataEmissao)}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <User className="w-3 h-3 text-gray-400" />
                            <span className="text-sm">
                              {fatura.cliente.nome}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="font-mono text-sm">
                          {fatura.cliente.nif || "---"}
                        </TableCell>
                        <TableCell
                          className={`text-right font-semibold ${isNotaCredito && fatura.totais.totalPagar < 0
                            ? "text-red-600"
                            : "text-violet-600"
                            }`}
                        >
                          {formatCurrency(fatura.totais.totalPagar)}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <CreditCard className="w-3 h-3 text-gray-400" />
                            <span className="text-sm">
                              {formaPagamentoLabel}
                            </span>
                          </div>
                        </TableCell>
                        {isAdmin && (
                          <TableCell className="text-sm">
                            {fatura.operador}
                          </TableCell>
                        )}
                        <TableCell>{getStatusBadge(fatura)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2 flex-wrap">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedFatura(fatura);
                                setDetalhesOpen(true);
                              }}
                              className="h-8"
                              title="Ver detalhes"
                            >
                              <Eye className="w-3 h-3 mr-1" />
                              Detalhes
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedFatura(fatura);
                                setVisualizerOpen(true);
                              }}
                              className="h-8 bg-violet-50 hover:bg-violet-100 border-violet-200"
                              title="Visualizar/Imprimir fatura"
                            >
                              <Printer className="w-3 h-3 mr-1" />
                              Visualizar
                            </Button>
                            {isAdmin &&
                              fatura.status !== "CANCELADA" &&
                              !isNotaCredito && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleCancelarFatura(fatura)}
                                  className="h-8 bg-red-50 hover:bg-red-100 border-red-200"
                                  title="Cancelar fatura"
                                >
                                  <XCircle className="w-3 h-3 mr-1 text-red-600" />
                                  Anular
                                </Button>
                              )}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <DetalhesFaturaModal
        open={detalhesOpen}
        onClose={() => {
          setDetalhesOpen(false);
          setSelectedFatura(null);
        }}
        fatura={selectedFatura}
      />

      <VisualizarFaturaModal
        open={visualizerOpen}
        onClose={() => {
          setVisualizerOpen(false);
          setSelectedFatura(null);
        }}
        fatura={selectedFatura}
        onPrintComplete={() => {
          refetch();
        }}
      />

      <ConfirmModal
        open={confirmModalOpen}
        onClose={() => {
          setConfirmModalOpen(false);
          setFaturaParaCancelar(null);
        }}
        onConfirm={executeCancelamento}
        title="Anular Fatura"
        description={
          faturaParaCancelar
            ? `Tem certeza que deseja anular a fatura ${faturaParaCancelar.numero} no valor de ${formatCurrency(faturaParaCancelar.totais.totalPagar)}? Uma Nota de Crédito será emitida automaticamente.`
            : ""
        }
        confirmText="Sim, anular e emitir Nota de Crédito"
        cancelText="Não, voltar"
        variant="danger"
        isLoading={cancelarFaturaMutation.isPending}
      />
    </div>
  );
};

export default Faturas;