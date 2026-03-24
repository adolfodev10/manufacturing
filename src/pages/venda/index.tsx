import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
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
  DollarSign,
  CreditCard,
  Users,
  Calendar,
  CheckCircle2,
  XCircle,
  Printer,
  LoaderCircle,
  Banknote,
  Smartphone,
  ShoppingBag,
  User,
  Box,
  Receipt,
  PlusCircle,
  MinusCircle,
  X,
  Check,
  FileText,
  Phone,
  Mail,
  MapPin,
  Download,
  History,
  Eye,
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
import QRCode from "qrcode";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

// Interface para itens da fatura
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

// Interface para retenções na fonte
interface Retencao {
  tipo: string;
  imposto: string;
  taxa: number;
  valor: number;
}

// Interface para dados da fatura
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
  observacoes?: string;
}

interface FaturaProps {
  open: boolean;
  onClose: () => void;
  faturaData: FaturaData;
  onPrintComplete?: () => void;
}

interface IClient {
  id: string;
  name: string;
  nif?: string;
  email?: string;
  telefone?: string;
  endereco?: string;
}

// Componente de Visualização e Impressão da Fatura (dentro do sistema)
export const VisualizarFatura = ({
  open,
  onClose,
  faturaData,
  onPrintComplete,
}: FaturaProps) => {
  const faturaRef = useRef<HTMLDivElement>(null);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);

  const formatCurrency = (value: number) => {
    return value.toLocaleString("pt-PT", {
      style: "currency",
      currency: "AOA",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const formatDate = (date: Date) => {
    return format(date, "dd/MM/yyyy - HH:mm", { locale: pt });
  };

  const generateQRCode = async () => {
    try {
      const qrData = {
        numeroFatura: faturaData.numero,
        nifEmitente: faturaData.empresa.nif,
        nifCliente: faturaData.cliente.nif || "999999999",
        dataEmissao: format(faturaData.dataEmissao, "yyyy-MM-dd HH:mm:ss"),
        total: faturaData.totais.totalPagar.toFixed(2),
        hash: faturaData.hashFiscal || "",
      };

      const qrString = JSON.stringify(qrData);
      const qrCodeUrl = await QRCode.toDataURL(qrString, {
        width: 150,
        margin: 2,
        color: {
          dark: "#000000",
          light: "#ffffff",
        },
      });
      return qrCodeUrl;
    } catch (error) {
      console.error("Erro ao gerar QR Code:", error);
      return null;
    }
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

      pdf.save(`Fatura_${faturaData.numero}.pdf`);
      toast.success("PDF gerado com sucesso!");
    } catch (error) {
      console.error("Erro ao gerar PDF:", error);
      toast.error("Erro ao gerar PDF!");
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  // Função de impressão sem abrir nova janela - usando React Print
  const handlePrint = async () => {
    setIsPrinting(true);
    
    try {
      const qrCodeUrl = await generateQRCode();
      const printContent = generatePrintContent(qrCodeUrl);
      
      // Criar um iframe invisível para impressão
      const iframe = document.createElement('iframe');
      iframe.style.position = 'absolute';
      iframe.style.width = '0px';
      iframe.style.height = '0px';
      iframe.style.border = 'none';
      document.body.appendChild(iframe);
      
      const iframeDoc = iframe.contentWindow?.document;
      if (iframeDoc) {
        iframeDoc.open();
        iframeDoc.write(printContent);
        iframeDoc.close();
        
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
        
        // Remover iframe após impressão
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
      console.error("Erro ao imprimir:", error);
      toast.error("Erro ao imprimir fatura!");
      setIsPrinting(false);
    }
  };

  const generatePrintContent = (qrCodeUrl: string | null) => {
    const qrCodeHtml = qrCodeUrl
      ? `<img src="${qrCodeUrl}" style="width: 100px; height: 100px; margin-top: 10px;" />`
      : "";

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <title>Fatura Eletrônica - ${faturaData.numero}</title>
          <style>
            * {
              margin: 0;
              padding: 0;
              box-sizing: border-box;
            }
            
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
            }
            
            .empresa-info {
              font-size: 10px;
              color: #555;
              margin-top: 5px;
            }
            
            .fatura-titulo {
              font-size: 24px;
              font-weight: bold;
              text-align: center;
              margin: 20px 0;
              color: #000;
            }
            
            .info-grid {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 20px;
              margin-bottom: 20px;
              padding: 15px;
              background: #f8fafc;
              border-radius: 8px;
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
            }
            
            td {
              padding: 8px;
              text-align: left;
              border: 1px solid #e2e8f0;
              font-size: 10px;
            }
            
            .text-right {
              text-align: right;
            }
            
            .text-center {
              text-align: center;
            }
            
            .totals {
              margin-top: 20px;
              text-align: right;
              padding: 15px;
              background: #f8fafc;
              border-radius: 8px;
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
            }
            
            .hash-fiscal {
              font-family: monospace;
              font-size: 8px;
              text-align: center;
              margin-top: 10px;
              color: #64748b;
              word-break: break-all;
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
              <div class="empresa-nome">${faturaData.empresa.nome}</div>
              <div class="empresa-info">
                NIF: ${faturaData.empresa.nif} | 
                Tel: ${faturaData.empresa.telefone}
                ${faturaData.empresa.email ? `| Email: ${faturaData.empresa.email}` : ""}
              </div>
              <div class="empresa-info">${faturaData.empresa.endereco}</div>
            </div>
            
            <div class="fatura-titulo">
              FATURA ELETRÔNICA
            </div>
            
            <div class="info-grid">
              <div class="info-box">
                <h4>DADOS DO DOCUMENTO</h4>
                <p><strong>Nº Fatura:</strong> ${faturaData.numero}</p>
                <p><strong>Data de Emissão:</strong> ${formatDate(faturaData.dataEmissao)}</p>
                ${faturaData.dataVencimento ? `<p><strong>Data Vencimento:</strong> ${format(faturaData.dataVencimento, "dd/MM/yyyy")}</p>` : ""}
                <p><strong>Forma de Pagamento:</strong> ${faturaData.formaPagamento}</p>
                <p><strong>Operador:</strong> ${faturaData.operador}</p>
              </div>
              
              <div class="info-box">
                <h4>CONTRIBUINTE / CLIENTE</h4>
                <p><strong>Nome:</strong> ${faturaData.cliente.nome}</p>
                ${faturaData.cliente.nif ? `<p><strong>NIF:</strong> ${faturaData.cliente.nif}</p>` : ""}
                ${faturaData.cliente.endereco ? `<p><strong>Endereço:</strong> ${faturaData.cliente.endereco}</p>` : ""}
                ${faturaData.cliente.telefone ? `<p><strong>Telefone:</strong> ${faturaData.cliente.telefone}</p>` : ""}
                ${faturaData.cliente.email ? `<p><strong>Email:</strong> ${faturaData.cliente.email}</p>` : ""}
              </div>
            </div>
            
            <table>
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Descrição</th>
                  <th class="text-center">Qtd</th>
                  <th class="text-right">Preço Unit</th>
                  <th class="text-right">Desconto</th>
                  <th class="text-right">Base</th>
                  <th class="text-right">IVA</th>
                  <th class="text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                ${faturaData.itens
                  .map(
                    (item) => `
                  <tr>
                    <td>${item.codigo || "-"}</td>
                    <td>${item.descricao}</td>
                    <td class="text-center">${item.quantidade}</td>
                    <td class="text-right">${formatCurrency(item.precoUnitario)}</td>
                    <td class="text-right">${item.desconto ? formatCurrency(item.desconto) : "-"}</td>
                    <td class="text-right">${formatCurrency(item.valor)}</td>
                    <td class="text-right">${formatCurrency(item.imposto)}</td>
                    <td class="text-right">${formatCurrency(item.total)}</td>
                  </tr>
                `,
                  )
                  .join("")}
              </tbody>
            </table>
            
            ${
              faturaData.retencoes && faturaData.retencoes.length > 0
                ? `
              <div style="margin-top: 15px;">
                <h4 style="font-size: 11px; margin-bottom: 5px;">Retenções na Fonte</h4>
                <table>
                  <thead>
                    <tr>
                      <th>Tipo</th>
                      <th>Imposto</th>
                      <th class="text-right">Taxa</th>
                      <th class="text-right">Valor</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${faturaData.retencoes
                      .map(
                        (retencao) => `
                      <tr>
                        <td>${retencao.tipo}</td>
                        <td>${retencao.imposto}</td>
                        <td class="text-right">${retencao.taxa}%</td>
                        <td class="text-right">${formatCurrency(retencao.valor)}</td>
                      </tr>
                    `,
                      )
                      .join("")}
                  </tbody>
                </table>
              </div>
            `
                : ""
            }
            
            <div class="totals">
              <p>Subtotal: ${formatCurrency(faturaData.totais.semImpostos)}</p>
              <p>IVA (14%): ${formatCurrency(faturaData.totais.impostos)}</p>
              ${faturaData.totais.descontos > 0 ? `<p>Descontos: ${formatCurrency(faturaData.totais.descontos)}</p>` : ""}
              <div class="total-final">
                <strong>TOTAL A PAGAR: ${formatCurrency(faturaData.totais.totalPagar)}</strong>
              </div>
            </div>
            
            ${qrCodeUrl ? `<div class="qr-code">${qrCodeHtml}</div>` : ""}
            
            ${faturaData.hashFiscal ? `<div class="hash-fiscal"><strong>Hash Fiscal:</strong> ${faturaData.hashFiscal}</div>` : ""}
            
            <div class="footer">
              <p>Documento processado por computador - Fatura Eletrónica válida para efeitos fiscais</p>
              <p>Este documento serve como recibo de pagamento e comprovativo de aquisição</p>
              <p>Obrigado pela preferência! Volte sempre.</p>
              <p style="margin-top: 10px;">${faturaData.observacoes || "Sujeito a IVA conforme CIVA Artº 14"}</p>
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
              Fatura Eletrônica
            </DialogTitle>
            <DialogDescription>
              Gerenciar a fatura eletrônica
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
              {isGeneratingPDF ? "Gerando PDF..." : "Download PDF"}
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
              {faturaData.empresa.nome}
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              {faturaData.empresa.endereco}
            </p>
            <div className="flex justify-center gap-4 mt-2 text-sm text-gray-500">
              <span className="flex items-center gap-1">
                <Phone className="w-3 h-3" />
                {faturaData.empresa.telefone}
              </span>
              {faturaData.empresa.email && (
                <span className="flex items-center gap-1">
                  <Mail className="w-3 h-3" />
                  {faturaData.empresa.email}
                </span>
              )}
            </div>
            <p className="text-sm font-medium mt-1">
              <span className="text-gray-600">NIF:</span>{" "}
              {faturaData.empresa.nif}
            </p>
          </div>

          {/* Título da Fatura */}
          <div className="text-center">
            <h2 className="text-3xl font-bold text-violet-600">
              FATURA ELETRÔNICA
            </h2>
          </div>

          {/* Informações da Fatura */}
          <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
            <div>
              <p className="text-xs text-gray-500">Fatura Nº</p>
              <p className="font-mono font-bold text-lg">{faturaData.numero}</p>
              <p className="text-xs text-gray-500 mt-2">Forma de Pagamento</p>
              <p className="font-medium">{faturaData.formaPagamento}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500">Data de Emissão</p>
              <p className="font-medium">
                {formatDate(faturaData.dataEmissao)}
              </p>
              <p className="text-xs text-gray-500 mt-2">Operador</p>
              <p className="font-medium">{faturaData.operador}</p>
            </div>
          </div>

          {/* Informações do Cliente */}
          <div className="border rounded-lg p-4">
            <div className="flex items-center gap-2 mb-3">
              <User className="w-4 h-4 text-violet-600" />
              <h3 className="font-semibold">Contribuinte / Cliente</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              <div>
                <p className="text-sm font-medium">{faturaData.cliente.nome}</p>
                {faturaData.cliente.nif && (
                  <p className="text-xs text-gray-500">
                    NIF: {faturaData.cliente.nif}
                  </p>
                )}
              </div>
              <div>
                {faturaData.cliente.endereco && (
                  <p className="text-xs text-gray-500 flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {faturaData.cliente.endereco}
                  </p>
                )}
                {faturaData.cliente.telefone && (
                  <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                    <Phone className="w-3 h-3" />
                    {faturaData.cliente.telefone}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Tabela de Itens - continuação do código existente... */}
          <div className="overflow-x-auto">
            <Table className="border">
              <TableHeader className="bg-gray-100">
                <TableRow>
                  <TableHead className="text-xs font-semibold">Código</TableHead>
                  <TableHead className="text-xs font-semibold">Descrição</TableHead>
                  <TableHead className="text-xs font-semibold text-center">Qt</TableHead>
                  <TableHead className="text-xs font-semibold text-right">Preço Unit</TableHead>
                  <TableHead className="text-xs font-semibold text-right">Desconto</TableHead>
                  <TableHead className="text-xs font-semibold text-right">Base</TableHead>
                  <TableHead className="text-xs font-semibold text-right">IVA</TableHead>
                  <TableHead className="text-xs font-semibold text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {faturaData.itens.map((item, index) => (
                  <TableRow key={index}>
                    <TableCell className="text-xs font-mono">{item.codigo || "-"}</TableCell>
                    <TableCell className="text-xs">{item.descricao}</TableCell>
                    <TableCell className="text-xs text-center">{item.quantidade}</TableCell>
                    <TableCell className="text-xs text-right">{formatCurrency(item.precoUnitario)}</TableCell>
                    <TableCell className="text-xs text-right">{item.desconto ? formatCurrency(item.desconto) : "-"}</TableCell>
                    <TableCell className="text-xs text-right">{formatCurrency(item.valor)}</TableCell>
                    <TableCell className="text-xs text-right">{formatCurrency(item.imposto)}</TableCell>
                    <TableCell className="text-xs text-right font-medium">{formatCurrency(item.total)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Totais do Documento */}
          <div className="border rounded-lg overflow-hidden">
            <Table className="w-full">
              <TableBody>
                <TableRow className="bg-gray-50">
                  <TableCell className="text-sm font-medium">Subtotal (sem impostos)</TableCell>
                  <TableCell className="text-sm text-right font-medium">
                    {formatCurrency(faturaData.totais.semImpostos)}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="text-sm">Valor de IVA (14%)</TableCell>
                  <TableCell className="text-sm text-right">
                    {formatCurrency(faturaData.totais.impostos)}
                  </TableCell>
                </TableRow>
                <TableRow className="bg-violet-50">
                  <TableCell className="text-base font-bold">Valor total a pagar</TableCell>
                  <TableCell className="text-base font-bold text-right text-violet-700">
                    {formatCurrency(faturaData.totais.totalPagar)}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>

          {/* Rodapé */}
          <div className="border-t pt-4 mt-4 text-center text-xs text-gray-500">
            <p className="mb-2">Documento processado por computador - Fatura Eletrónica válida para efeitos fiscais</p>
            <p className="mb-2">Este documento serve como recibo de pagamento e comprovativo de aquisição</p>
            <p className="mt-4 font-medium">Obrigado pela preferência! Volte sempre.</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// Componente de Histórico de Faturas para Reimpressão
export const HistoricoFaturas = ({ onSelectFatura }: { onSelectFatura: (fatura: FaturaData) => void }) => {
  const [faturas, setFaturas] = useState<FaturaData[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("todos");

  useEffect(() => {
    const savedInvoices = JSON.parse(localStorage.getItem("invoices") || "[]");
    setFaturas(savedInvoices);
  }, []);

  const filteredFaturas = faturas.filter(fatura => {
    const matchesSearch = fatura.numero.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          fatura.cliente.nome.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === "todos" || fatura.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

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

  return (
    <Card className="border-0 shadow-lg ">
      <CardHeader className="bg-gradient-to-r from-violet-600 to-purple-600 text-white">
        <CardTitle className="flex items-center gap-2">
          <History className="w-5 h-5" />
          Histórico de Faturas
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        <div className="space-y-4">
          {/* Filtros */}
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

          {/* Tabela de Faturas */}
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
                    <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                      Nenhuma fatura encontrada
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredFaturas.map((fatura) => (
                    <TableRow key={fatura.numero} className="hover:bg-gray-50">
                      <TableCell className="font-mono font-medium">{fatura.numero}</TableCell>
                      <TableCell className="text-sm">{formatDate(fatura.dataEmissao)}</TableCell>
                      <TableCell>{fatura.cliente.nome}</TableCell>
                      <TableCell>{fatura.cliente.nif || "---"}</TableCell>
                      <TableCell className="text-right font-medium">
                        {formatCurrency(fatura.totais.totalPagar)}
                      </TableCell>
                      <TableCell>
                        <Badge className={fatura.status === "EMITIDA" ? "bg-blue-100 text-blue-700" : "bg-green-100 text-green-700"}>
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

// Componente Principal de Vendas atualizado
export const Vendas = () => {
  const user = useAuthStore();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState<IClient | null>(null);
  const [visualizerOpen, setVisualizerOpen] = useState(false);
  const [historicoOpen, setHistoricoOpen] = useState(false);
  const [selectedProducts, setSelectedProducts] = useState<IProduct[]>([]);
  const [saleQuantities, setSaleQuantities] = useState<Record<string, number>>({});
  const [selectedPayment, setSelectedPayment] = useState<"CACHE" | "TPA" | "MULTICAIXA_EXPRESS" | null>(null);
  const [currentFaturaData, setCurrentFaturaData] = useState<FaturaData | null>(null);

  const { data: clients = [] } = useQuery({
    queryKey: ["clients"],
    queryFn: async () => clientRoutes.getAll(),
  });

  const { data: products = [], isLoading: loadingProducts } = useQuery({
    queryKey: ["produtos-vendidos"],
    queryFn: async () => productRoutes.getAll(),
  });

  const paymentMethods = [
    { value: "CACHE", label: "Dinheiro", icon: <Banknote className="w-4 h-4" /> },
    { value: "TPA", label: "TPA", icon: <CreditCard className="w-4 h-4" /> },
    { value: "MULTICAIXA_EXPRESS", label: "Multicaixa Express", icon: <Smartphone className="w-4 h-4" /> },
  ];

  const toggleProduct = (p: IProduct, checked: boolean) => {
    setSelectedProducts((prev) =>
      checked ? [...prev, p] : prev.filter((x) => x.id_product !== p.id_product)
    );
    setSaleQuantities((prev) => ({ ...prev, [p.id_product]: prev[p.id_product] || 1 }));
  };

  const handleQuantityChange = (id: string, qty: number) => {
    setSaleQuantities((prev) => ({ ...prev, [id]: qty }));
  };

  const deleteProduct = async (id: string) => {
    try {
      await productRoutes.deleteProduct(id);
      toast.success("Produto excluído com sucesso!");
      queryClient.invalidateQueries();
    } catch {
      toast.error("Erro ao excluir produto!");
    }
  };

  const generateHashFiscal = (faturaData: any): string => {
    const dataString = `${faturaData.numero}|${faturaData.empresa.nif}|${faturaData.cliente.nif || "999999999"}|${faturaData.totais.totalPagar}|${faturaData.dataEmissao.toISOString()}`;
    let hash = 0;
    for (let i = 0; i < dataString.length; i++) {
      const char = dataString.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash;
    }
    return Math.abs(hash).toString(16).toUpperCase();
  };

  const getNextInvoiceNumber = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth() + 1;
    const key = `invoice-counter-${year}-${month}`;
    const current = parseInt(localStorage.getItem(key) || "0", 10);
    const next = current + 1;
    localStorage.setItem(key, next.toString());
    return `${year}${month.toString().padStart(2, "0")}${next.toString().padStart(4, "0")}`;
  };

  const generateFaturaData = (): FaturaData => {
    const invoiceNumber = getNextInvoiceNumber();
    const empresaInfo = {
      nome: "EKO - COMÉRCIO GERAL (SU), LDA",
      nif: "5003862524",
      endereco: "Rua Bairro Tala Hady, Nº A, Município do Cazenga - LUANDA, ANGOLA",
      telefone: "+244 923 456 789",
      email: "eko.comercial@eko.ao",
      regimeIVA: "Regime Normal",
      codigoEstabelecimento: "001",
    };

    const clienteInfo = selectedClient || {
      id: "999",
      name: "Consumidor Final",
      nif: "999999999",
    };

      console.log("Gerando fatura para cliente:", clienteInfo); 

    const itens: FaturaItem[] = selectedProducts.map((p) => {
      const quantity = saleQuantities[p.id_product] || 1;
      const precoUnitario = parseFloat(p.price || "0");
      const valor = precoUnitario * quantity;
      const imposto = valor * 0.14;
      const total = valor + imposto;

      return {
        codigo: p.id_product?.substring(0, 10) || "-",
        descricao: p.name_product || "Produto sem descrição",
        quantidade: quantity,
        precoUnitario: precoUnitario,
        desconto: 0,
        valor: valor,
        imposto: imposto,
        total: total,
        taxaIVA: 14,
      };
    });

    const semImpostos = itens.reduce((sum, item) => sum + item.valor, 0);
    const impostos = itens.reduce((sum, item) => sum + item.imposto, 0);
    const descontos = 0;
    const totalPagar = semImpostos + impostos - descontos;

    const faturaData: FaturaData = {
      id: Date.now().toString(),
      numero: `FR ${invoiceNumber}`,
      dataEmissao: new Date(),
      dataVencimento: new Date(new Date().setDate(new Date().getDate() + 30)),
      cliente: {
        nome: clienteInfo.name,
        nif: clienteInfo.nif,
        endereco: clienteInfo.endereco,
        telefone: clienteInfo.telefone,
        email: clienteInfo.email,
        codigoCliente: clienteInfo.id,
      },
      empresa: empresaInfo,
      itens: itens,
      totais: { semImpostos, impostos, descontos, totalPagar },
      formaPagamento: paymentMethods.find((m) => m.value === selectedPayment)?.label || "Dinheiro",
      operador: user?.user?.name || "Sistema",
      observacoes: "Fatura eletrónica emitida por computador. Válida para todos os efeitos legais.",
      status: "EMITIDA",
    };

    faturaData.hashFiscal = generateHashFiscal(faturaData);
    return faturaData;
  };

  const handleFinalizeSale = async () => {
    if (!selectedClient) {
      toast.error("Selecione um cliente para finalizar a venda!");
      return;
    }

    if (!selectedPayment) {
      toast.error("Selecione uma forma de pagamento para finalizar a venda!");
      return;
    }

    for (let p of selectedProducts) {
      const qty = saleQuantities[p.id_product] || 0;
      const available = Number(p.quantity);
      if (qty < 1 || qty > available) {
        toast.error(`Quantidade inválida para o produto ${p.name_product}!`);
        return;
      }
    }

    try {
      for (let p of selectedProducts) {
        const qty = saleQuantities[p.id_product] || 0;
        const newQuantity = Number(p.quantity) - qty;

        await productRoutes.updateProduct(p.id_product, {
          ...p,
          quantity: newQuantity.toString(),
          estado: newQuantity === 0 ? "VENDIDO" : "VENDENDO",
          category: p.category ?? "Sem categoria",
          created_at: new Date(p.created_at).toISOString(),
          updated_at: new Date().toISOString(),
        });

        await vendaRoutes.createVenda({
          name_product: p.name_product,
          category: p.category ?? "Sem categoria",
          methodPayment: selectedPayment,
          date_validate: p.date_validate,
          price: p.price,
          quantity: String(qty),
          estado: "VENDIDO",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          date_venda: new Date(),
        });
      }

      const faturaData = generateFaturaData();
      setCurrentFaturaData(faturaData);

      const savedInvoices = JSON.parse(localStorage.getItem("invoices") || "[]");
      savedInvoices.push(faturaData);
      localStorage.setItem("invoices", JSON.stringify(savedInvoices));

      queryClient.invalidateQueries({ queryKey: ["produtos-vendidos"] });
      setIsModalOpen(false);
      setVisualizerOpen(true);
      setSelectedProducts([]);
      setSaleQuantities({});
      setSelectedPayment(null);
      setSelectedClient(null);

      toast.success("Venda realizada com sucesso! Fatura eletrônica gerada.");
    } catch (error) {
      console.error("Erro ao finalizar venda:", error);
      toast.error("Erro ao finalizar venda!");
    }
  };

  const handleReimprimirFatura = (fatura: FaturaData) => {
    setCurrentFaturaData(fatura);
    setVisualizerOpen(true);
    setHistoricoOpen(false);
    toast.info(`Reimprimindo fatura ${fatura.numero}`);
  };

  const filteredProducts = products
    ?.filter((product: IProduct) =>
      product?.name_product?.toLowerCase().includes(searchTerm?.toLowerCase())
    )
    ?.filter((product: IProduct) => Number(product.quantity) > 0);

  if (loadingProducts) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoaderCircle className="h-8 w-8 animate-spin text-violet-600" />
      </div>
    );
  }

  const isAnySwitchChecked = selectedProducts.length > 0;
  const totalValue = selectedProducts.reduce((sum, p) => {
    const qty = saleQuantities[p.id_product] || 0;
    const price = parseFloat(p.price || "0");
    return sum + price * qty;
  }, 0);
  const totalWithIVA = totalValue * 1.14;

  return (
    <div className="space-y-6 p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      {/* Header com botão de histórico */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
            Vendas
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Gerencie as vendas e realize transações com fatura eletrônica
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setHistoricoOpen(true)}
            className="border-violet-200 text-violet-600 hover:bg-violet-50"
          >
            <History className="w-4 h-4 mr-2" />
            Histórico de Faturas
          </Button>
          {isAnySwitchChecked && (
            <Button
              onClick={() => setIsModalOpen(true)}
              className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white shadow-lg shadow-green-200"
            >
              <ShoppingCart className="w-4 h-4 mr-2" />
              Finalizar Venda ({selectedProducts.length}{" "}
              {selectedProducts.length === 1 ? "produto" : "produtos"})
            </Button>
          )}
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Pesquisar produtos por nome..."
          className="pl-10 border-0 shadow-sm bg-white focus-visible:ring-violet-500"
        />
      </div>

      {/* Selected Products Summary */}
      {isAnySwitchChecked && (
        <Card className="border-0 shadow-lg bg-gradient-to-r from-violet-600 to-purple-600 text-white">
          <CardContent className="p-4">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-lg">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm text-white/80">Produtos selecionados</p>
                  <p className="text-2xl font-bold">{selectedProducts.length}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-lg">
                  <DollarSign className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm text-white/80">Valor total (+IVA)</p>
                  <p className="text-2xl font-bold">
                    {totalWithIVA.toLocaleString("pt-PT", {
                      style: "currency",
                      currency: "AOA",
                      maximumFractionDigits: 0,
                    })}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Products Table */}
      <Card className="border-0 shadow-lg overflow-hidden">
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-gray-50">
              <TableRow>
                <TableHead className="text-xs font-semibold text-gray-600">Produto</TableHead>
                <TableHead className="text-xs font-semibold text-gray-600">Preço</TableHead>
                <TableHead className="text-xs font-semibold text-gray-600">Qtd</TableHead>
                <TableHead className="text-xs font-semibold text-gray-600">Categoria</TableHead>
                <TableHead className="text-xs font-semibold text-gray-600">Validade</TableHead>
                <TableHead className="text-xs font-semibold text-gray-600">Status</TableHead>
                <TableHead className="text-xs font-semibold text-gray-600 text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProducts?.map((e: IProduct) => {
                const checked = selectedProducts.some((x) => x.id_product === e.id_product);
                const validateDate = new Date(e.date_validate);
                const today = new Date();
                const isExpired = validateDate < today;
                return (
                  <TableRow key={e.id_product} className="hover:bg-gray-50 transition-colors group">
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 bg-violet-100 rounded-lg">
                          <Box className="w-4 h-4 text-violet-600" />
                        </div>
                        <span className="font-medium">{e.name_product}</span>
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">
                      {parseFloat(e.price).toLocaleString("pt-PT", {
                        style: "currency",
                        currency: "AOA",
                      })}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="bg-gray-50">
                        {e.quantity}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="bg-gray-50">
                        {e.category || "Sem categoria"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-sm text-gray-600">
                        <Calendar className="w-3 h-3" />
                        {new Date(e.date_validate).toLocaleDateString("pt-PT")}
                      </div>
                    </TableCell>
                    <TableCell>
                      {isExpired ? (
                        <Badge className="bg-red-100 text-red-700 border-0">
                          <XCircle className="w-3 h-3 mr-1" />
                          Expirado
                        </Badge>
                      ) : (
                        <Badge className="bg-green-100 text-green-700 border-0">
                          <CheckCircle2 className="w-3 h-3 mr-1" />
                          Disponível
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        {isExpired ? (
                          <Button
                            onClick={() => deleteProduct(e.id_product)}
                            className="h-8 w-8 bg-transparent hover:bg-red-100 shadow-none p-0"
                            title="Eliminar produto"
                          >
                            <Trash2Icon className="w-4 h-4 text-red-600" />
                          </Button>
                        ) : (
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-gray-400 mr-2">
                              {checked ? "Selecionado" : "Selecionar"}
                            </span>
                            <Switch
                              checked={checked}
                              onCheckedChange={(checked) => toggleProduct(e, checked)}
                              className="data-[state=checked]:bg-green-500"
                            />
                          </div>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Modal de Venda */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader className="bg-gradient-to-r from-violet-600 to-purple-600 text-white sticky top-0 z-10">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <ShoppingCart className="w-5 h-5" />
                  Finalizar Venda - Fatura Eletrônica
                </CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsModalOpen(false)}
                  className="text-white hover:bg-white/20"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              {/* Método de Pagamento */}
              <div className="space-y-3">
                <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-violet-600" />
                  Forma de Pagamento
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {paymentMethods.map((method) => (
                    <Button
                      key={method.value}
                      type="button"
                      variant={selectedPayment === method.value ? "default" : "outline"}
                      className={`h-auto py-3 px-2 flex flex-col items-center gap-1 ${
                        selectedPayment === method.value
                          ? "bg-violet-600 text-white border-violet-600"
                          : "hover:border-violet-600 hover:text-violet-600"
                      }`}
                      onClick={() => setSelectedPayment(method.value as any)}
                    >
                      {method.icon}
                      <span className="text-xs">{method.label}</span>
                    </Button>
                  ))}
                </div>
              </div>

              {/* Cliente */}
              <div className="space-y-3">
                <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                  <Users className="w-4 h-4 text-violet-600" />
                  Cliente
                </label>
                <Select
                value={selectedClient?.id || ""}
                  onValueChange={(value) => {
                    if(value === "999"){
                      setSelectedClient({
                        id: "999",
                        name: "Consumidor Final",
                        nif: "999999999",
                      })
                    } 
                    else {
                      const client = clients.find((c: IClient) => c.id === value);
                      if (client){
                        setSelectedClient(client);
                        console.log("Cliente selecionado: ", client);
                      } 
                    }
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Selecione um cliente" />
                    {selectedClient && (
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4" />
                        <span>{selectedClient.name}</span>
                        {selectedClient.nif && selectedClient.nif !== "999" && (
                          <span className="text-xs text-gray-500">({selectedClient.nif})</span>
                        )}
                      </div>
                    )}
                  </SelectTrigger>
                  <SelectContent>
                    {clients.map((client: IClient) => (
                      <SelectItem key={client.id} value={client.id}>
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4" />
                          <span>{client.name}</span>
                          {client.nif && <span className="text-xs text-gray-500">({client.nif})</span>}
                        </div>
                      </SelectItem>
                    ))}
                    <SelectItem value="999">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4" />
                        <span>Consumidor Final</span>
                        <span className="text-xs text-gray-500">(999999999)</span>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-gray-500">
                  * Para fatura eletrônica válida, é necessário NIF do cliente
                </p>
              </div>

              {/* Produtos Selecionados */}
              <div className="space-y-3">
                <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                  <Package className="w-4 h-4 text-violet-600" />
                  Produtos
                </label>
                <div className="space-y-4">
                  {selectedProducts.map((p: IProduct) => (
                    <Card key={p.id_product} className="border border-gray-200">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <div className="p-1.5 bg-violet-100 rounded">
                              <Box className="w-4 h-4 text-violet-600" />
                            </div>
                            <span className="font-medium">{p.name_product}</span>
                          </div>
                          <Badge variant="outline">Disponível: {p.quantity}</Badge>
                        </div>

                        <div className="flex items-center gap-4">
                          <div className="flex-1">
                            <label className="text-xs text-gray-500 mb-1 block">Quantidade</label>
                            <div className="flex items-center gap-2">
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="h-8 w-8 p-0"
                                onClick={() => {
                                  const current = saleQuantities[p.id_product] || 1;
                                  if (current > 1) handleQuantityChange(p.id_product, current - 1);
                                }}
                              >
                                <MinusCircle className="w-4 h-4" />
                              </Button>
                              <Input
                                type="number"
                                min={1}
                                max={Number(p.quantity)}
                                value={saleQuantities[p.id_product] ?? 1}
                                onChange={(e) => handleQuantityChange(p.id_product, Number(e.target.value))}
                                className="w-20 text-center"
                              />
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="h-8 w-8 p-0"
                                onClick={() => {
                                  const current = saleQuantities[p.id_product] || 1;
                                  if (current < Number(p.quantity)) handleQuantityChange(p.id_product, current + 1);
                                }}
                              >
                                <PlusCircle className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>

                          <div className="text-right">
                            <label className="text-xs text-gray-500 mb-1 block">Subtotal (+IVA)</label>
                            <p className="font-semibold text-violet-600">
                              {(
                                parseFloat(p.price) *
                                (saleQuantities[p.id_product] || 1) *
                                1.14
                              ).toLocaleString("pt-PT", {
                                style: "currency",
                                currency: "AOA",
                              })}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Resumo da Venda */}
              <Card className="bg-gradient-to-r from-gray-50 to-gray-100 border-0">
                <CardContent className="p-4">
                  <h3 className="font-medium mb-3 flex items-center gap-2">
                    <Receipt className="w-4 h-4 text-violet-600" />
                    Resumo da Venda
                  </h3>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Subtotal (sem IVA)</span>
                      <span className="font-medium">
                        {totalValue.toLocaleString("pt-PT", {
                          style: "currency",
                          currency: "AOA",
                        })}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">IVA (14%)</span>
                      <span className="font-medium">
                        {(totalValue * 0.14).toLocaleString("pt-PT", {
                          style: "currency",
                          currency: "AOA",
                        })}
                      </span>
                    </div>
                    <div className="border-t pt-2 mt-2">
                      <div className="flex justify-between font-semibold">
                        <span>Total a Pagar</span>
                        <span className="text-lg text-violet-600">
                          {totalWithIVA.toLocaleString("pt-PT", {
                            style: "currency",
                            currency: "AOA",
                          })}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setIsModalOpen(false)}>
                  Cancelar
                </Button>
                <Button
                  className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                  onClick={handleFinalizeSale}
                >
                  <Check className="w-4 h-4 mr-2" />
                  Emitir Fatura Eletrônica
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Modal de Histórico de Faturas */}
      <Dialog open={historicoOpen} onOpenChange={setHistoricoOpen}>
        <DialogContent className="max-w-4xl  min-h-[70vh] bg-white max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl">
              <History className="w-5 h-5 text-violet-600" />
              Histórico de Faturas
            </DialogTitle>
            <DialogDescription>
              Visualize o histórico de faturas emitidas pela plataforma
            </DialogDescription>
          </DialogHeader>
          <HistoricoFaturas onSelectFatura={handleReimprimirFatura} />
        </DialogContent>
      </Dialog>

      {/* Modal de Visualização da Fatura */}
      {currentFaturaData && (
        <VisualizarFatura
          open={visualizerOpen}
          onClose={() => {
            setVisualizerOpen(false);
            setCurrentFaturaData(null);
          }}
          faturaData={currentFaturaData}
          onPrintComplete={() => {
            toast.success("Fatura impressa com sucesso!");
          }}
        />
      )}
    </div>
  );
};