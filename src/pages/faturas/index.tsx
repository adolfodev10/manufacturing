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
  MapPin,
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
import { useQueryClient } from "@tanstack/react-query";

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
  formaPagamento: "MISTO" | "TPA" | "CACHE";
  operador: string;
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
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  variant?: "default" | "danger" | "success";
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
    <Dialog open={open} onOpenChange={onClose}>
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
          <Button variant="outline" onClick={onClose} className="flex-1">
            {cancelText}
          </Button>
          <Button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className={`flex-1 ${styles.button}`}
          >
            {confirmText}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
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
                className={`mt-1 ${
                  isNotaCredito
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

  const [qrCodeUrl, setQRCodeUrl] = useState<string>("");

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

        setQRCodeUrl(url);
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
    if (!faturaRef.current) return;

    setIsGeneratingPDF(true);
    try {
      const canvas = await html2canvas(faturaRef.current, {
        scale: 2,
        backgroundColor: "#ffffff",
        logging: false,
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const imgWidth = 210;
      const pageHeight = 297;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(`Fatura_${fatura.numero}.pdf`);
      toast.success("PDF gerado com sucesso!");
    } catch (error) {
      toast.error("Erro ao gerar PDF!");
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const handlePrint = async () => {
    setIsPrinting(true);

    try {
      const printContent = await generatePrintContent();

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

  const generatePrintContent = async (): Promise<string> => {
    const qrCodeHtml = qrCodeUrl
      ? `<div class="qr-code">
        <p style="font-size: 9px; color: #64748b; margin-bottom:8px;">QR Code Fiscal - AGT</p>
        <img src="${qrCodeUrl}" style="width: 120px; height: 120px; margin:0 auto; display: block;" alt="QR Code Fiscal" />
        <p style="font-size: 8px; color: #94a3b8; margin-top: 5px;">Digitalize para verificar a autenticidade do documento</p>
      </div>`
      : "";

    const hashFiscalHtml = fatura.hashFiscal
      ? `<div class="hash-fiscal">
        <strong>Hash Fiscal AGT:</strong><br/>
        <span style="word-break: break-all;">${fatura.hashFiscal}</span>
      </div>`
      : "";

    return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8">
        <title>Fatura Eletrónica - ${fatura.numero}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { 
            font-family: 'Arial', sans-serif; 
            font-size: 11px; 
            line-height: 1.4; 
            padding: 20px; 
            background: white; 
          }
          .fatura-container { 
            max-width: 210mm; 
            margin: 0 auto; 
            background: white;
            padding: 10px;
          }
          .header { 
            text-align: center; 
            border-bottom: 2px solid #000; 
            padding-bottom: 15px; 
            margin-bottom: 20px; 
          }
          .empresa-nome { 
            font-size: 18px; 
            font-weight: bold; 
            margin-bottom: 5px; 
            color: #1e293b;
          }
          .empresa-info { 
            font-size: 10px; 
            color: #555; 
            margin-top: 3px;
          }
          .fatura-titulo { 
            font-size: 22px; 
            font-weight: bold; 
            text-align: center; 
            margin: 20px 0; 
            color: #000;
            letter-spacing: 2px;
          }
          .info-grid { 
            display: grid; 
            grid-template-columns: 1fr 1fr; 
            gap: 20px; 
            margin-bottom: 20px; 
            padding: 15px; 
            background: #f8fafc; 
            border-radius: 8px;
            border: 1px solid #e2e8f0;
          }
          .info-box { 
            padding: 10px; 
            border-left: 3px solid #2563eb; 
          }
          .info-box h4 { 
            font-size: 12px;
            font-weight: bold; 
            margin-bottom: 8px; 
            color: #1e293b; 
          }
          .info-box p { 
            font-size: 10px; 
            margin: 3px 0; 
            color: #334155; 
          }
          table { 
            width: 100%; 
            border-collapse: collapse; 
            margin: 20px 0; 
          }
          th { 
            background: #f1f5f9; 
            padding: 10px; 
            text-align: left; 
            font-weight: bold; 
            font-size: 10px; 
            border: 1px solid #e2e8f0;
            color: #1e293b;
          }
          td { 
            padding: 8px; 
            text-align: left; 
            border: 1px solid #e2e8f0; 
            font-size: 10px; 
          }
          .text-right { text-align: right; }
          .text-center { text-align: center; }
          .totals { 
            margin-top: 20px; 
            text-align: right; 
            padding: 15px; 
            background: #f8fafc; 
            border-radius: 8px;
            border: 1px solid #e2e8f0;
          }
          .totals p { 
            margin: 5px 0;
            font-size: 11px; 
          }
          .totals .total-final { 
            font-size: 16px; 
            font-weight: bold; 
            color: #2563eb; 
            margin-top: 10px; 
            padding-top: 10px; 
            border-top: 2px solid #cbd5e1; 
          }
          .footer { 
            margin-top: 30px; 
            padding-top: 15px; 
            border-top: 1px dashed #cbd5e1; 
            text-align: center; 
            font-size: 9px; 
            color: #64748b; 
          }
          .qr-code { 
            text-align: center; 
            margin-top: 20px;
            padding: 15px;
            border: 1px dashed #cbd5e1;
            border-radius: 8px;
            background: #fafafa;
          }
          .qr-code img {
            display: block;
            margin: 0 auto;
          }
          .hash-fiscal { 
            font-family: 'Courier New', monospace; 
            font-size: 8px; 
            text-align: center; 
            margin-top: 15px; 
            color: #64748b; 
            padding: 10px;
            background: #f1f5f9;
            border-radius: 4px;
          }
          @media print { 
            body { 
              padding: 0;
              margin: 0;
            } 
            .no-print { 
              display: none;
            } 
          }
        </style>
      </head>
      <body>
        <div class="fatura-container">
          <div class="header">
            <div class="empresa-nome">${fatura.empresa.nome}</div>
            <div class="empresa-info">NIF: ${fatura.empresa.nif} | Tel: ${fatura.empresa.telefone}</div>
            <div class="empresa-info">${fatura.empresa.endereco}</div>
          </div>
          <div class="fatura-titulo">FATURA ELETRÔNICA</div>
          <div class="info-grid">
            <div class="info-box">
              <h4>DADOS DO DOCUMENTO</h4>
              <p><strong>Nº Fatura:</strong> ${fatura.numero}</p>
              <p><strong>Data de Emissão:</strong> ${formatDate(fatura.dataEmissao)}</p>
              <p><strong>Forma de Pagamento:</strong> ${fatura.formaPagamento}</p>
              <p><strong>Operador:</strong> ${fatura.operador}</p>
            </div>
            <div class="info-box">
              <h4>CONTRIBUINTE / CLIENTE</h4>
              <p><strong>Nome:</strong> ${fatura.cliente.nome}</p>
              ${fatura.cliente.nif ? `<p><strong>NIF:</strong> ${fatura.cliente.nif}</p>` : ""}
              ${fatura.cliente.endereco ? `<p><strong>Endereço:</strong> ${fatura.cliente.endereco}</p>` : ""}
              ${fatura.cliente.telefone ? `<p><strong>Telefone:</strong> ${fatura.cliente.telefone}</p>` : ""}
              ${fatura.cliente.email ? `<p><strong>Email:</strong> ${fatura.cliente.email}</p>` : ""}
            </div>
          </div>
          <table>
            <thead>
              <tr>
                <th>Código</th>
                <th>Descrição</th>
                <th class="text-center">Qtd</th>
                <th class="text-right">Preço Unit</th>
                <th class="text-right">Base</th>
                <th class="text-right">IVA (14%)</th>
                <th class="text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              ${fatura.itens
                .map(
                  (item) => `
                <tr>
                  <td>${item.codigo || "-"}</td>
                  <td>${item.descricao}</td>
                  <td class="text-center">${item.quantidade}</td>
                  <td class="text-right">${formatCurrency(item.precoUnitario)}</td>
                  <td class="text-right">${formatCurrency(item.valor)}</td>
                  <td class="text-right">${formatCurrency(item.imposto)}</td>
                  <td class="text-right">${formatCurrency(item.total)}</td>
                </tr>
              `,
                )
                .join("")}
            </tbody>
          </table>
          <div class="totals">
            <p>Subtotal (sem impostos): ${formatCurrency(fatura.totais.semImpostos)}</p>
            ${fatura.totais.descontos > 0 ? `<p>Descontos: -${formatCurrency(fatura.totais.descontos)}</p>` : ""}
            <p>IVA (14%): ${formatCurrency(fatura.totais.impostos)}</p>
            <div class="total-final">TOTAL A PAGAR: ${formatCurrency(fatura.totais.totalPagar)}</div>
          </div>
          ${qrCodeHtml}
          ${hashFiscalHtml}
          <div class="footer">
            <p>Documento processado por computador - Fatura Eletrónica válida para efeitos fiscais</p>
            <p>Obrigado pela preferência! Volte sempre.</p>
            <p style="margin-top: 5px; font-size: 8px;">
              Emitido em: ${format(new Date(), "dd/MM/yyyy 'às' HH:mm:ss", { locale: pt })}
            </p>
          </div>
        </div>
      </body>
    </html>
  `;
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto p-0">
        <div className="sticky top-0 z-10 bg-white border-b px-6 py-4 flex justify-between items-center">
          <DialogHeader className="p-0">
            <DialogTitle className="flex items-center gap-2 text-xl">
              <FileText className="w-5 h-5 text-violet-600" />
              Fatura Eletrônica - {fatura.numero}
            </DialogTitle>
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
              {isGeneratingPDF ? "Gerando..." : "PDF"}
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
              {isPrinting ? "Imprimindo..." : "Imprimir"}
            </Button>
            <Button variant="outline" onClick={onClose}>
              <X className="w-4 h-4 mr-2" />
              Fechar
            </Button>
          </div>
        </div>

        <div ref={faturaRef} className="p-6 space-y-6 bg-white">
          {/* Cabeçalho da Empresa */}
          <div className="text-center border-b pb-6">
            <h1 className="text-2xl font-bold text-gray-800">
              {fatura.empresa.nome}
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              {fatura.empresa.endereco}
            </p>
            <div className="flex justify-center gap-4 mt-2 text-sm text-gray-500">
              <span className="flex items-center gap-1">
                <Phone className="w-3 h-3" />
                {fatura.empresa.telefone}
              </span>
              {fatura.empresa.email && (
                <span className="flex items-center gap-1">
                  <Mail className="w-3 h-3" />
                  {fatura.empresa.email}
                </span>
              )}
            </div>
            <p className="text-sm font-medium mt-1">
              <span className="text-gray-600">NIF:</span> {fatura.empresa.nif}
            </p>
          </div>

          <div className="text-center">
            <h2 className="text-3xl font-bold text-violet-600">
              FATURA ELETRÔNICA
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
            <div>
              <p className="text-xs text-gray-500">Fatura Nº</p>
              <p className="font-mono font-bold text-lg">{fatura.numero}</p>
              <p className="text-xs text-gray-500 mt-2">Forma de Pagamento</p>
              <p className="font-medium">{fatura.formaPagamento}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500">Data de Emissão</p>
              <p className="font-medium">{formatDate(fatura.dataEmissao)}</p>
              <p className="text-xs text-gray-500 mt-2">Operador</p>
              <p className="font-medium">{fatura.operador}</p>
            </div>
          </div>

          <div className="border rounded-lg p-4">
            <div className="flex items-center gap-2 mb-3">
              <User className="w-4 h-4 text-violet-600" />
              <h3 className="font-semibold">Contribuinte / Cliente</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              <div>
                <p className="text-sm font-medium">{fatura.cliente.nome}</p>
                {fatura.cliente.nif && (
                  <p className="text-xs text-gray-500">
                    NIF: {fatura.cliente.nif}
                  </p>
                )}
              </div>
              <div>
                {fatura.cliente.endereco && (
                  <p className="text-xs text-gray-500 flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {fatura.cliente.endereco}
                  </p>
                )}
                {fatura.cliente.telefone && (
                  <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                    <Phone className="w-3 h-3" />
                    {fatura.cliente.telefone}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <Table className="border">
              <TableHeader className="bg-gray-100">
                <TableRow>
                  <TableHead className="text-xs font-semibold">
                    Código
                  </TableHead>
                  <TableHead className="text-xs font-semibold">
                    Descrição
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-center">
                    Qt
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-right">
                    Preço Unit
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-right">
                    Base
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-right">
                    IVA
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-right">
                    Total
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {fatura.itens.map((item, index) => (
                  <TableRow key={index}>
                    <TableCell className="text-xs font-mono">
                      {item.codigo || "-"}
                    </TableCell>
                    <TableCell className="text-xs">{item.descricao}</TableCell>
                    <TableCell className="text-xs text-center">
                      {item.quantidade}
                    </TableCell>
                    <TableCell className="text-xs text-right">
                      {formatCurrency(item.precoUnitario)}
                    </TableCell>
                    <TableCell className="text-xs text-right">
                      {formatCurrency(item.valor)}
                    </TableCell>
                    <TableCell className="text-xs text-right">
                      {formatCurrency(item.imposto)}
                    </TableCell>
                    <TableCell className="text-xs text-right font-medium">
                      {formatCurrency(item.total)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="border rounded-lg overflow-hidden">
            <Table className="w-full">
              <TableBody>
                <TableRow className="bg-gray-50">
                  <TableCell className="text-sm font-medium">
                    Subtotal (sem impostos)
                  </TableCell>
                  <TableCell className="text-sm text-right font-medium">
                    {formatCurrency(fatura.totais.semImpostos)}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="text-sm">Valor de IVA (14%)</TableCell>
                  <TableCell className="text-sm text-right">
                    {formatCurrency(fatura.totais.impostos)}
                  </TableCell>
                </TableRow>
                <TableRow className="bg-violet-50">
                  <TableCell className="text-base font-bold">
                    Valor total a pagar
                  </TableCell>
                  <TableCell className="text-base font-bold text-right text-violet-700">
                    {formatCurrency(fatura.totais.totalPagar)}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>

          {fatura.hashFiscal && (
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-xs font-mono break-all">
                <strong>Hash Fiscal:</strong> {fatura.hashFiscal}
              </p>
            </div>
          )}

          {qrCodeUrl && (
            <div className="flex flex-col items-center mt-6 border rounded-lg p-4 bg-gray-50">
              <p className="text-xs text-gray-500 mb-2 font-medium">
                QR Code Fiscal - AGT
              </p>
              <img src={qrCodeUrl} alt="QR Code Fiscal" className="w-36 h-36" />
              <p className="text-[10px] text-gray-400 mt-2 text-center">
                Digitalize para validar a autenticidade da fatura
              </p>
            </div>
          )}

          <div className="border-t pt-4 mt-4 text-center text-xs text-gray-500">
            <p className="mb-2">
              Documento processado por computador - Fatura Eletrónica válida
              para efeitos fiscais
            </p>
            <p className="mt-4 font-medium">
              Obrigado pela preferência! Volte sempre.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// ==================== COMPONENTE PRINCIPAL ====================
export const Faturas = () => {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [faturas, setFaturas] = useState<FaturaData[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("todos");
  const [filterDate, setFilterDate] = useState<string>("");
  const [selectedFatura, setSelectedFatura] = useState<FaturaData | null>(null);
  const [visualizerOpen, setVisualizerOpen] = useState(false);
  const [detalhesOpen, setDetalhesOpen] = useState(false);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [faturaParaCancelar, setFaturaParaCancelar] =
    useState<FaturaData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  /*{
   * Já existe endpoints para fatura não precisas guardar em JSON
   * Ou não precisas guardar em localStorage
   * As faturas devem ser guardadas no banco de dados
  }*/

  //   const {data: faturaData} = useQuery({
  //   queryKey: ["faturas"],
  //   queryFn: async () =>{
  //     const response = await api.get(`/fatura/getAll`);
  //     return response.data;
  //   }
  // })

  // const operadorID = faturaData?.data?.map((e:any)=>e.operadorId)

  // if(user?.id_user === operadorID){
  //   console.log("Bom");
  // }
  // else{
  //   console.log("Ruím");
  // }


  // ===== VERIFICAÇÃO DE PERMISSÃO =====
  const userRole = user?.role?.toUpperCase();
  const isAdmin =
    userRole === "ADMIN" ||
    userRole === "ADMINISTRADOR" ||
    userRole === "GERENTE";
  const isOperator = userRole === "OPERADOR" || userRole === "OPERADOR_CAIXA";
  const hasAccess = isAdmin || isOperator;

  useEffect(() => {
    loadFaturas();
  }, []);

  const loadFaturas = () => {
    setIsLoading(true);
    try {
      const savedInvoices = JSON.parse(
        localStorage.getItem("invoices") || "[]",
      );
      const sortedInvoices = savedInvoices.sort(
        (a: FaturaData, b: FaturaData) =>
          new Date(b.dataEmissao).getTime() - new Date(a.dataEmissao).getTime(),
      );
      setFaturas(sortedInvoices);
    } catch (error) {
      toast.error("Erro ao carregar faturas!");
    } finally {
      setIsLoading(false);
    }
  };

  // ===== FILTRO POR OPERADOR (apenas para operadores) =====
  const getFaturasVisiveis = (): FaturaData[] => {
    if (isAdmin) {
      return faturas;
    }
    const operadorNome = user?.name || user?.email || "Operador";
    return faturas.filter((f) => f.operador === operadorNome);
  };

  // ===== AÇÕES PERMITIDAS =====
  const handleCancelarFatura = (fatura: FaturaData) => {
    // APENAS ADMIN PODE CANCELAR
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

  const executeCancelamento = () => {
    if (!faturaParaCancelar) return;

    const updatedFaturas = faturas.map((f) =>
      f.id === faturaParaCancelar.id
        ? { ...f, status: "CANCELADA" as const }
        : f,
    );

    const notaCredito: FaturaData = {
      id: `NC-${Date.now()}`,
      numero: faturaParaCancelar.numero.replace("FR ", "NC "),
      dataEmissao: new Date(),
      dataVencimento: faturaParaCancelar.dataVencimento,
      cliente: { ...faturaParaCancelar.cliente },
      empresa: { ...faturaParaCancelar.empresa },
      itens: faturaParaCancelar.itens.map((item) => ({
        ...item,
      })),
      totais: {
        semImpostos: -Math.abs(faturaParaCancelar.totais.semImpostos),
        impostos: -Math.abs(faturaParaCancelar.totais.impostos),
        descontos: 0,
        totalPagar: -Math.abs(faturaParaCancelar.totais.totalPagar),
      },
      formaPagamento: faturaParaCancelar.formaPagamento,
      operador: user?.name || "Operador Desconhecido",
      status: "EMITIDA",
      observacoes: `Anula a fatura ${faturaParaCancelar.numero}`,
      faturaOriginal: faturaParaCancelar.numero,
    };

    const todasFaturas = [...updatedFaturas, notaCredito];

    setFaturas(todasFaturas);
    // localStorage.setItem("invoices", JSON.stringify(todasFaturas));
    toast.success(
      `Fatura ${faturaParaCancelar.numero} cancelada! Nota de Crédito ${notaCredito.numero} emitida.`,
    );
    queryClient.invalidateQueries({ queryKey: ["produtos-vendidos"] });
    setFaturaParaCancelar(null);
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

  // ===== DADOS FILTRADOS =====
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

  // ===== ESTATÍSTICAS (apenas das faturas visíveis) =====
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

  // ===== SEM ACESSO =====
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

  // ===== LOADING =====
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoaderCircle className="h-8 w-8 animate-spin text-violet-600" />
      </div>
    );
  }

  // ===== RENDER =====
  return (
    <div className="space-y-6 p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      {/* Header */}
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
          onClick={loadFaturas}
          variant="outline"
          className="border-violet-200 text-violet-600 hover:bg-violet-50"
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Atualizar
        </Button>
      </div>

      {/* Cards de Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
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

      {/* Filtros */}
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

      {/* Tabela de Faturas */}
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
                  {/* Operador só vê coluna "Operador" se for admin */}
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
                          className={`text-right font-semibold ${
                            isNotaCredito && fatura.totais.totalPagar < 0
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
                              {fatura.formaPagamento}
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
                          <div className="flex justify-end gap-2">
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
                              className="h-8"
                              title="Imprimir fatura"
                            >
                              <Printer className="w-3 h-3 mr-1" />
                              Imprimir
                            </Button>
                            {/* CANCELAR - APENAS ADMIN */}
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

      {/* Modal de Detalhes */}
      <DetalhesFaturaModal
        open={detalhesOpen}
        onClose={() => {
          setDetalhesOpen(false);
          setSelectedFatura(null);
        }}
        fatura={selectedFatura}
      />

      {/* Modal de Visualização/Impressão */}
      <VisualizarFaturaModal
        open={visualizerOpen}
        onClose={() => {
          setVisualizerOpen(false);
          setSelectedFatura(null);
        }}
        fatura={selectedFatura}
        onPrintComplete={() => {
          loadFaturas();
        }}
      />

      {/* Modal de Confirmação de Cancelamento */}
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
      />
    </div>
  );
};

export default Faturas;
