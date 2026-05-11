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
  observacoes?: string;
}

interface FaturaProps {
  open: boolean;
  onClose: () => void;
  faturaData: FaturaData;
  onPrintComplete?: () => void;
}

interface IClient {
  id_client: string;
  name: string;
  nif?: string;
  email?: string;
  telefone?: string;
  endereco?: string;
}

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
      const imgWidth = 190;
      const pageHeight = 277;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, "PNG", 10, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 10, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(`Fatura_${faturaData.numero}.pdf`);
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
      const printContent = generatePrintContent();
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
          if (onPrintComplete) onPrintComplete();
          toast.success("Fatura enviada para impressão!");
        }, 1000);
      }
    } catch (error) {
      toast.error("Erro ao imprimir fatura!");
      setIsPrinting(false);
    }
  };

  const generatePrintContent = () => {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <title>Fatura - ${faturaData.numero}</title>
          <style>
            * {
              margin: 0;
              padding: 0;
              box-sizing: border-box;
            }
            body {
              font-family: 'Courier New', 'Arial', monospace;
              font-size: 10px;
              padding: 15px;
              background: white;
            }
            .fatura {
              max-width: 210mm;
              margin: 0 auto;
            }
            .text-center { text-align: center; }
            .text-right { text-align: right; }
            .text-left { text-align: left; }
            .font-bold { font-weight: bold; }
            .mb-1 { margin-bottom: 4px; }
            .mb-2 { margin-bottom: 8px; }
            .mt-1 { margin-top: 4px; }
            .mt-2 { margin-top: 8px; }
            .p-1 { padding: 4px; }
            .p-2 { padding: 8px; }
            
            /* Estilo da Cooperativa */
            .cooperativa {
              text-align: center;
              margin-bottom: 20px;
            }
            .cooperativa-nome {
              font-size: 14px;
              font-weight: bold;
            }
            .cooperativa-endereco {
              font-size: 9px;
            }
            
            /* AGT */
            .agt {
              text-align: center;
              font-size: 9px;
              border-bottom: 2px solid #000;
              padding-bottom: 8px;
              margin-bottom: 15px;
            }
            
            /* Título FACTURA */
            .fatura-title {
              text-align: center;
              margin: 15px 0;
            }
            .fatura-title span {
              border: 1px solid #000;
              padding: 4px 20px;
              font-size: 16px;
              font-weight: bold;
              display: inline-block;
            }
            
            /* Info row (número e data) */
            .info-row {
              display: flex;
              justify-content: space-between;
              margin-bottom: 15px;
            }
            .info-box {
              border: 1px solid #000;
              padding: 6px 10px;
              width: 48%;
            }
            
            /* Tabela principal */
            table {
              width: 100%;
              border-collapse: collapse;
              margin: 10px 0;
            }
            th, td {
              border: 1px solid #000;
              padding: 6px 4px;
              vertical-align: top;
            }
            th {
              background: #f5f5f5;
              font-weight: bold;
            }
            
            /* Retenções */
            .retencoes-title {
              font-size: 8px;
              font-style: italic;
              margin-top: 10px;
              margin-bottom: 5px;
            }
            
            /* Totais */
            .totals {
              margin-top: 15px;
              text-align: right;
            }
            .totals-box {
              border: 1px solid #000;
              padding: 10px;
              display: inline-block;
              width: 100%;
            }
            .totals-row {
              display: flex;
              justify-content: space-between;
              margin-bottom: 5px;
            }
            .totals-final {
              border-top: 1px solid #000;
              margin-top: 8px;
              padding-top: 8px;
              font-weight: bold;
            }
            
            /* Rodapé */
            .footer {
              text-align: center;
              margin-top: 20px;
              font-size: 8px;
              border-top: 1px dashed #000;
              padding-top: 10px;
            }
            
            @media print {
              body { padding: 0; margin: 0; }
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="fatura">
            <!-- COOPERATIVA -->
            <div class="cooperativa">
              <div class="cooperativa-nome">${faturaData.empresa.nome}</div>
              <div class="cooperativa-endereco">${faturaData.empresa.endereco}</div>
              <div class="cooperativa-endereco">Contacto: ${faturaData.empresa.telefone}</div>
              <div class="cooperativa-endereco">NIF: ${faturaData.empresa.nif}</div>
            </div>
            
            <!-- Nº FACTURA e DATA -->
            <div class="info-row">
              <div class="info-box">
                <strong>Factura nº</strong> ${faturaData.numero}
              </div>
              <div class="info-box">
                <strong>Data de emissão:</strong> ${formatDate(faturaData.dataEmissao)}
              </div>
            </div>
            
            <!-- AGT -->
            <div class="agt">
              <div>Administração Geral Tributária</div>
              <div>Nº de Contribuinte: ${faturaData.empresa.nif}</div>
              <div>Rua Marechal Broz Tito nº 42 - Bairro Cruzeiro - Tel: +244 222 706 000</div>
            </div>
            
            <!-- TABELA PRINCIPAL -->
            <table>
              <thead>
                <tr>
                  <th>Tipo</th>
                  <th>Código</th>
                  <th>Descrição</th>
                  <th class="text-center">Qt</th>
                  <th class="text-right">Preço Unit</th>
                  <th class="text-right">Desconto</th>
                  <th class="text-right">Valor</th>
                  <th class="text-right">Impostos</th>
                  <th class="text-right">Total</th>
                 </tr>
              </thead>
              <tbody>
                ${
                  faturaData.itens.length > 0
                    ? faturaData.itens
                        .map(
                          (item) => `
                  <tr>
                    <td>-</td>
                    <td>${item.codigo || "-"}</td>
                    <td>${item.descricao}</td>
                    <td class="text-center">${item.quantidade}</td>
                    <td class="text-right">${formatCurrency(item.precoUnitario)}</td>
                    <td class="text-right">${item.desconto && item.desconto > 0 ? formatCurrency(item.desconto) : "-"}</td>
                    <td class="text-right">${formatCurrency(item.valor)}</td>
                    <td class="text-right">${formatCurrency(item.imposto)}</td>
                    <td class="text-right">${formatCurrency(item.total)}</td>
                  </tr>
                `,
                        )
                        .join("")
                    : `
                  <tr>
                    <td>-</td>
                    <td>-</td>
                    <td>-</td>
                    <td class="text-center">-</td>
                    <td class="text-right">-</td>
                    <td class="text-right">-</td>
                    <td class="text-right">-</td>
                    <td class="text-right">-</td>
                    <td class="text-right">-</td>
                  </tr>
                `
                }
              </tbody>
            </table>
            
            <!-- TOTAIS RETIDOS NA FONTE -->
            <div class="retencoes-title">
              Totais retidos na fonte ou cativados pelo adquirente (valores informativos não integrados no total do documento)
            </div>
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
                ${
                  faturaData.retencoes && faturaData.retencoes.length > 0
                    ? faturaData.retencoes
                        .map(
                          (ret) => `
                  <tr>
                    <td>${ret.tipo}</td>
                    <td>${ret.imposto}</td>
                    <td class="text-right">${ret.taxa}%</td>
                    <td class="text-right">${formatCurrency(ret.valor)}</td>
                  </tr>
                `,
                        )
                        .join("")
                    : `
                  <tr>
                    <td>-</td>
                    <td>-</td>
                    <td class="text-right">-</td>
                    <td class="text-right">-</td>
                  </tr>
                `
                }
              </tbody>
            </table>
            
            <!-- TOTAIS DO DOCUMENTO -->
            <div class="totals">
              <div class="totals-box">
                <div class="totals-row">
                  <span>Totais sem impostos</span>
                  <span>${formatCurrency(faturaData.totais.semImpostos)}</span>
                </div>
                <div class="totals-row">
                  <span>Valor de impostos</span>
                  <span>${formatCurrency(faturaData.totais.impostos)}</span>
                </div>
                <div class="totals-row">
                  <span>Valor de descontos</span>
                  <span>${formatCurrency(faturaData.totais.descontos)}</span>
                </div>
                <div class="totals-row totals-final">
                  <span>Valor total a pagar</span>
                  <span>${formatCurrency(faturaData.totais.totalPagar)}</span>
                </div>
              </div>
            </div>
            
            <!-- FORMA DE PAGAMENTO E OPERADOR -->
            <div style="margin-top: 10px; font-size: 9px;">
              <div>Forma de Pagamento: ${faturaData.formaPagamento}</div>
              <div>Operador: ${faturaData.operador}</div>
            </div>
            
            <!-- RODAPÉ -->
            <div class="footer">
              <div>${faturaData.observacoes || "Sujeito a IVA conforme CIVA Artº 14"}</div>
              <div class="mt-1">Obrigado pela preferência! Volte sempre.</div>
              <div class="mt-1">Documento processado por computador - Fatura válida para efeitos fiscais</div>
            </div>
          </div>
        </body>
      </html>
    `;
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-0 bg-gray-100">
        <div className="sticky top-0 z-10 bg-white border-b px-6 py-4 flex justify-between items-center shadow-sm">
          <DialogHeader className="p-0">
            <DialogTitle className="flex items-center gap-2 text-xl">
              <FileText className="w-5 h-5 text-violet-600" />
              Fatura - Formato Angolano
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

        {/* CONTEÚDO DA FATURA */}
        <div
          ref={faturaRef}
          className="p-8 bg-white m-6 shadow-lg rounded-lg"
          style={{ fontFamily: "'Courier New', monospace", fontSize: "11px" }}
        >
          {/* COOPERATIVA */}
          <div className="text-center mb-5">
            <div className="font-bold text-base">{faturaData.empresa.nome}</div>
            <div className="text-xs">{faturaData.empresa.endereco}</div>
            <div className="text-xs">
              Contacto: {faturaData.empresa.telefone}
            </div>
            <div className="text-xs">NIF: {faturaData.empresa.nif}</div>
          </div>

          {/* Nº FACTURA e DATA */}
          <div className="flex gap-3 mb-4">
            <div className="border border-black p-2 flex-1">
              <span className="font-bold">Factura nº</span> {faturaData.numero}
            </div>
            <div className="border border-black p-2 flex-1">
              <span className="font-bold">Data de emissão:</span>{" "}
              {formatDate(faturaData.dataEmissao)}
            </div>
          </div>

          {/* AGT */}
          <div className="text-center border-b-2 border-black pb-2 mb-4">
            <div className="text-xs">Administração Geral Tributária</div>
            <div className="text-xs">
              Nº de Contribuinte: {faturaData.empresa.nif}
            </div>
            <div className="text-xs">
              Rua Marechal Broz Tito nº 42 - Bairro Cruzeiro - Tel: +244 222 706
              000
            </div>
          </div>

          {/* TABELA PRINCIPAL */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-black text-xs">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border border-black p-1 text-left">Tipo</th>
                  <th className="border border-black p-1 text-left">Código</th>
                  <th className="border border-black p-1 text-left">
                    Descrição
                  </th>
                  <th className="border border-black p-1 text-center">Qt</th>
                  <th className="border border-black p-1 text-right">
                    Preço Unit
                  </th>
                  <th className="border border-black p-1 text-right">
                    Desconto
                  </th>
                  <th className="border border-black p-1 text-right">Valor</th>
                  <th className="border border-black p-1 text-right">
                    Impostos
                  </th>
                  <th className="border border-black p-1 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {faturaData.itens.map((item, idx) => (
                  <tr key={idx}>
                    <td className="border border-black p-1">-</td>
                    <td className="border border-black p-1">
                      {item.codigo || "-"}
                    </td>
                    <td className="border border-black p-1">
                      {item.descricao}
                    </td>
                    <td className="border border-black p-1 text-center">
                      {item.quantidade}
                    </td>
                    <td className="border border-black p-1 text-right">
                      {formatCurrency(item.precoUnitario)}
                    </td>
                    <td className="border border-black p-1 text-right">
                      {item.desconto && item.desconto > 0
                        ? formatCurrency(item.desconto)
                        : "-"}
                    </td>
                    <td className="border border-black p-1 text-right">
                      {formatCurrency(item.valor)}
                    </td>
                    <td className="border border-black p-1 text-right">
                      {formatCurrency(item.imposto)}
                    </td>
                    <td className="border border-black p-1 text-right font-medium">
                      {formatCurrency(item.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* TOTAIS RETIDOS NA FONTE */}
          <div className="mt-4">
            <div className="text-xs italic mb-1">
              Totais retidos na fonte ou cativados pelo adquirente (valores
              informativos não integrados no total do documento)
            </div>
            <table className="w-full border-collapse border border-black text-xs">
              <thead>
                <tr>
                  <th className="border border-black p-1 text-left">Tipo</th>
                  <th className="border border-black p-1 text-left">Imposto</th>
                  <th className="border border-black p-1 text-right">Taxa</th>
                  <th className="border border-black p-1 text-right">Valor</th>
                </tr>
              </thead>
              <tbody>
                {faturaData.retencoes && faturaData.retencoes.length > 0 ? (
                  faturaData.retencoes.map((ret, idx) => (
                    <tr key={idx}>
                      <td className="border border-black p-1">{ret.tipo}</td>
                      <td className="border border-black p-1">{ret.imposto}</td>
                      <td className="border border-black p-1 text-right">
                        {ret.taxa}%
                      </td>
                      <td className="border border-black p-1 text-right">
                        {formatCurrency(ret.valor)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="border border-black p-1">-</td>
                    <td className="border border-black p-1">-</td>
                    <td className="border border-black p-1 text-right">-</td>
                    <td className="border border-black p-1 text-right">-</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* TOTAIS DO DOCUMENTO */}
          <div className="mt-5">
            <div className="font-bold text-xs mb-1">
              Totais do documento (valores em kwanzas)
            </div>
            <div className="border border-black p-3">
              <div className="flex justify-between text-xs">
                <span>Totais sem impostos</span>
                <span>{formatCurrency(faturaData.totais.semImpostos)}</span>
              </div>
              <div className="flex justify-between text-xs mt-1">
                <span>Valor de impostos</span>
                <span>{formatCurrency(faturaData.totais.impostos)}</span>
              </div>
              <div className="flex justify-between text-xs mt-1">
                <span>Valor de descontos</span>
                <span>{formatCurrency(faturaData.totais.descontos)}</span>
              </div>
              <div className="flex justify-between font-bold text-sm mt-2 pt-2 border-t border-black">
                <span>Valor total a pagar</span>
                <span className="text-violet-700">
                  {formatCurrency(faturaData.totais.totalPagar)}
                </span>
              </div>
            </div>
          </div>

          {/* FORMA DE PAGAMENTO E OPERADOR */}
          <div className="mt-3 text-xs">
            <div>Forma de Pagamento: {faturaData.formaPagamento}</div>
            <div>Operador: {faturaData.operador}</div>
          </div>

          {/* RODAPÉ */}
          <div className="mt-5 pt-3 border-t border-dashed text-center text-xs text-gray-600">
            <div>
              {faturaData.observacoes || "Sujeito a IVA conforme CIVA Artº 14"}
            </div>
            <div className="mt-2">Obrigado pela preferência! Volte sempre.</div>
            <div className="mt-1">
              Documento processado por computador - Fatura válida para efeitos
              fiscais
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export const HistoricoFaturas = ({
  onSelectFatura,
}: {
  onSelectFatura: (fatura: FaturaData) => void;
}) => {
  const [faturas, setFaturas] = useState<FaturaData[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("todos");

  useEffect(() => {
    const savedInvoices = JSON.parse(localStorage.getItem("invoices") || "[]");
    setFaturas(savedInvoices);
  }, []);

  const filteredFaturas = faturas.filter((fatura) => {
    const matchesSearch =
      fatura.numero.toLowerCase().includes(searchTerm.toLowerCase()) ||
      fatura.cliente.nome.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      filterStatus === "todos" || fatura.status === filterStatus;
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
    <Card className="border-0 shadow-lg">
      <CardHeader className="bg-gradient-to-r from-violet-600 to-purple-600 text-white">
        <CardTitle className="flex items-center gap-2">
          <History className="w-5 h-5" />
          Histórico de Faturas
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
                  filteredFaturas.map((fatura) => (
                    <TableRow key={fatura.numero} className="hover:bg-gray-50">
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

export const Vendas = () => {
  const user = useAuthStore();
  const queryClient = useQueryClient();

  const [caixaAberto, setCaixaAberto] = useState(false);
  const [showCaixaModal, setShowCaixaModal] = useState(false);
  const [valorInicialCaixa, setValorInicialCaixa] = useState("");
  const [isAbrindoCaixa, setIsAbrindoCaixa] = useState(false);

  useEffect(() => {
    verificarStatusCaixa();
  }, []);

  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState<IClient | null>(null);
  const [visualizerOpen, setVisualizerOpen] = useState(false);
  const [historicoOpen, setHistoricoOpen] = useState(false);
  const [selectedProducts, setSelectedProducts] = useState<IProduct[]>([]);
  const [saleQuantities, setSaleQuantities] = useState<Record<string, number>>(
    {},
  );

  const verificarStatusCaixa = () => {
    const userId = user?.user?.id_user || user?.user?.email;

    const dataHoje = new Date().toLocaleDateString("pt-PT");
    const caixaKey = `caixa-${userId}-${dataHoje}`;
    const caixaData = localStorage.getItem(caixaKey);

    if (caixaData) {
      const caixa = JSON.parse(caixaData);
      setCaixaAberto(caixa.aberto === true);
    } else {
      setCaixaAberto(false);
    }
  };

  const handleAbrirCaixa = () => {
    if (!valorInicialCaixa || parseFloat(valorInicialCaixa) <= 0) {
      toast.error("Informe um valor inicial válido para abrir o caixa.");
      return;
    }
    setIsAbrindoCaixa(true);

    setTimeout(() => {
      const userId = user?.user?.id_user || user?.user?.email;
      const dataHoje = new Date().toLocaleDateString("pt-PT");
      const caixaKey = `caixa-${userId}-${dataHoje}`;
      const caixaData = {
        aberto: true,
        valorInicial: parseFloat(valorInicialCaixa),
        dataAbertura: new Date().toISOString(),
        operador: user?.user?.name || user?.user?.email || "Desconecido",
        vendas: [],
      };

      localStorage.setItem(caixaKey, JSON.stringify(caixaData));
      setCaixaAberto(true);
      setShowCaixaModal(false);
      setValorInicialCaixa("");
      setIsAbrindoCaixa(false);

      toast.success("Caixa aberto com sucesso!");
    }, 1000);
  };

  const handleIniciarVenda = () => {
    if (!caixaAberto) {
      setShowCaixaModal(true);
      return;
    }
  };

  const [paymentSplits, setPaymentSplits] = useState({
    CACHE: 0,
    TPA: 0,
  });

  const [isNewClient, setIsNewClient] = useState(false);
  const [newClientData, setNewClientData] = useState({
    name: "",
  });

  const [customerSearch, setCustomerSearch] = useState("");
  const [currentFaturaData, setCurrentFaturaData] = useState<FaturaData | null>(
    null,
  );

  const { data: clients = [] } = useQuery({
    queryKey: ["clients"],
    queryFn: async () => clientRoutes.getAll(),
  });

  const { data: products = [], isLoading: loadingProducts } = useQuery({
    queryKey: ["produtos-vendidos"],
    queryFn: async () => productRoutes.getAll(),
  });

  const toggleProduct = (p: IProduct, checked: boolean) => {
    setSelectedProducts((prev) =>
      checked
        ? [...prev, p]
        : prev.filter((x) => x.id_product !== p.id_product),
    );
    setSaleQuantities((prev) => ({
      ...prev,
      [p.id_product]: prev[p.id_product] || 1,
    }));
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

    const monthFormatted = month.toString().padStart(2, "0");
    return `000AB.${year}/${monthFormatted}${next.toString().padStart(5, "0")}`;
  };

  const generateFaturaData = (cliente: IClient): FaturaData => {
    const invoiceNumber = getNextInvoiceNumber();
    const empresaInfo = {
      nome: "EKO - COMÉRCIO GERAL (SU), LDA",
      nif: "5003862524",
      endereco:
        "Rua Bairro Tala Hady, Nº A, Município do Cazenga - LUANDA, ANGOLA",
      telefone: "+244 923 456 789",
      email: "eko.comercial@eko.ao",
      regimeIVA: "Regime Normal",
      codigoEstabelecimento: "001",
    };

    const clienteInfo = cliente || {
      id_client: "999",
      name: "Consumidor Final",
      nif: "999999999",
      endereco: "Não informado",
    };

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

    // Determinar forma de pagamento baseado nos splits
    let formaPagamento = "";
    if (paymentSplits.CACHE > 0 && paymentSplits.TPA > 0) {
      formaPagamento = `Numerário: ${paymentSplits.CACHE.toLocaleString("pt-PT", { style: "currency", currency: "AOA" })} + TPA: ${paymentSplits.TPA.toLocaleString("pt-PT", { style: "currency", currency: "AOA" })}`;
    } else if (paymentSplits.CACHE > 0) {
      formaPagamento = "Numerário";
    } else if (paymentSplits.TPA > 0) {
      formaPagamento = "TPA";
    }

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
        codigoCliente: clienteInfo.id_client,
      },
      empresa: empresaInfo,
      itens: itens,
      totais: { semImpostos, impostos, descontos, totalPagar },
      formaPagamento: formaPagamento,
      operador: user?.user?.name || "Sistema",
      observacoes: "Sujeito a IVA conforme CIVA Artº 14",
      status: "EMITIDA",
    };

    faturaData.hashFiscal = generateHashFiscal(faturaData);
    return faturaData;
  };

  const handleFinalizeSale = async () => {
    // Validar pagamento
    const totalPaid = (paymentSplits.CACHE || 0) + (paymentSplits.TPA || 0);
    if (totalPaid !== totalWithIVA) {
      toast.error("O valor pago deve ser igual ao total da venda!");
      return;
    }

    if (!paymentSplits.CACHE && !paymentSplits.TPA) {
      toast.error("Selecione pelo menos uma forma de pagamento!");
      return;
    }

    // Validar cliente
    let clientToUse = selectedClient;
    if (isNewClient) {
      if (!newClientData.name) {
        toast.error("Nome é obrigatório para novo cliente!");
        return;
      }
      clientToUse = {
        id_client: `new_temp_id_${Date.now()}`,
        name: newClientData.name,
        nif: "Não informado",
        endereco: "Não informado",
      };
    }

    if (!clientToUse) {
      toast.error("Selecione um cliente para finalizar a venda!");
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
      const methodPayment: any =
        paymentSplits.CACHE > 0 && paymentSplits.TPA > 0
          ? "MISTO"
          : paymentSplits.CACHE > 0
            ? "CACHE"
            : "TPA";

      for (let p of selectedProducts) {
        const qty = saleQuantities[p.id_product] || 0;
        const newQuantity = Number(p.quantity) - qty;

        await productRoutes.updateProduct(p.id_product, {
          ...p,
          quantity: newQuantity.toString(),
          estado: newQuantity === 0 ? "VENDIDO" : "VENDENDO",
          category: p.category ?? "Sem categoria",
          created_at: new Date(p.created_at as any).toISOString() as any,
          updated_at: new Date().toISOString(),
          date_validate: p.date_validate as any,
          date_venda: new Date(),
          name_product: p.name_product,
          price: p.price,
        });

        const vendaData = {
          name_product: p.name_product,
          category: p.category ?? "Sem categoria",
          methodPayment: methodPayment,
          date_validate: new Date() || p.date_validate, // Enviar como está, o backend deve aceitar
          price: p.price, // Garantir que é número
          quantity: String(qty), // Enviar como número, não string
          estado: "VENDIDO" as any,
          date_venda: new Date(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          // Campos opcionais que podem ser necessários
          id: p.id_product,
          client_name: clientToUse?.name || "Consumidor Final",
          client_nif: clientToUse?.nif || "999999999",
          payment_details: {
            cache: paymentSplits.CACHE || 0,
            tpa: paymentSplits.TPA || 0,
            total: totalPaid,
          },
        };

        await vendaRoutes.createVenda(vendaData);
      }

      const faturaData = generateFaturaData(clientToUse);
      setCurrentFaturaData(faturaData);

      const savedInvoices = JSON.parse(
        localStorage.getItem("invoices") || "[]",
      );
      savedInvoices.push(faturaData);
      localStorage.setItem("invoices", JSON.stringify(savedInvoices));

      queryClient.invalidateQueries({ queryKey: ["produtos-vendidos"] });
      setIsModalOpen(false);
      setVisualizerOpen(true);
      setSelectedProducts([]);
      setSaleQuantities({});
      setPaymentSplits({ CACHE: 0, TPA: 0 });
      setSelectedClient(null);
      setIsNewClient(false);
      setNewClientData({ name: "" });

      toast.success("Venda realizada com sucesso! Fatura eletrônica gerada.");
    } catch (error) {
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
      product?.name_product?.toLowerCase().includes(searchTerm?.toLowerCase()),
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

  if (!caixaAberto) {
    return (
      <div className="space-y-6 p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
        <Card className="border-2 border-yellow-300 bg-yellow-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-yellow-200 rounded-full">
                  <Banknote className="w-6 h-6 text-yellow-700" />
                </div>
                <div>
                  <h3 className="font-semibold text-yellow-800">
                    Caixa Fechado
                  </h3>
                  <p className="text-sm text-yellow-700">
                    É necessário abrir o caixa para realizar vendas
                  </p>
                </div>
              </div>
              <Button
                onClick={() => setShowCaixaModal(true)}
                className="bg-yellow-600 hover:bg-yellow-700"
              >
                <Banknote className="w-4 h-4 mr-2" />
                Abrir Caixa
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  } else {
    <Card className="border-2 border-green-300 bg-green-50">
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-green-600" />
          <div>
            <span className="font-medium text-green-800">Caixa Aberto</span>
            <span className="text-sm text-green-600 ml-2">
              — Pronto para vender
            </span>
          </div>
        </div>
      </CardContent>
    </Card>;
  }

    <Dialog open={showCaixaModal} onOpenChange={setShowCaixaModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-yellow-100 mb-4">
              <Banknote className="w-6 h-6 text-yellow-600" />
            </div>
            <DialogTitle className="text-center text-xl">
              Abrir Caixa
            </DialogTitle>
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
              <label className="text-sm font-medium text-gray-700">
                Operador
              </label>
              <Input
                value={user?.user?.name || "Operador"}
                disabled
                className="bg-gray-50"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 flex items-center gap-1">
                Valor Inicial (Troco) *
                <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="Ex: 50.000,00"
                  value={valorInicialCaixa}
                  onChange={(e) => setValorInicialCaixa(e.target.value)}
                  className="pl-8"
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
            <Button
              variant="outline"
              onClick={() => {
                setShowCaixaModal(false);
                setValorInicialCaixa("");
              }}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleAbrirCaixa}
              disabled={isAbrindoCaixa || !valorInicialCaixa}
              className="bg-yellow-600 hover:bg-yellow-700"
            >
              {isAbrindoCaixa ? (
                <LoaderCircle className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Check className="w-4 h-4 mr-2" />
              )}
              Confirmar Abertura
            </Button>
          </div>
        </DialogContent>
      </Dialog>

  return (
    <div className="space-y-6 p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      {/* Header */}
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
                  <p className="text-2xl font-bold">
                    {selectedProducts.length}
                  </p>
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
                <TableHead className="text-xs font-semibold text-gray-600">
                  Produto
                </TableHead>
                <TableHead className="text-xs font-semibold text-gray-600">
                  Preço
                </TableHead>
                <TableHead className="text-xs font-semibold text-gray-600">
                  Qtd
                </TableHead>
                <TableHead className="text-xs font-semibold text-gray-600">
                  Categoria
                </TableHead>
                <TableHead className="text-xs font-semibold text-gray-600">
                  Validade
                </TableHead>
                <TableHead className="text-xs font-semibold text-gray-600">
                  Status
                </TableHead>
                <TableHead className="text-xs font-semibold text-gray-600 text-right">
                  Ações
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProducts?.map((e: IProduct) => {
                const checked = selectedProducts.some(
                  (x) => x.id_product === e.id_product,
                );
                const validateDate = new Date(e.date_validate as any);
                const today = new Date();
                const isExpired = validateDate < today;
                return (
                  <TableRow
                    key={e.id_product}
                    className="hover:bg-gray-50 transition-colors group"
                  >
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
                        {new Date(e.date_validate as any).toLocaleDateString(
                          "pt-PT",
                        )}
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
                              onCheckedChange={(checked) =>
                                toggleProduct(e, checked)
                              }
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

                {/* Numerário (Cash) */}
                <div className="p-4 border border-gray-200 rounded-lg space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Banknote className="w-5 h-5 text-green-600" />
                      <span className="font-medium">Numerário (Dinheiro)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        min="0"
                        max={totalWithIVA}
                        value={paymentSplits.CACHE || ""}
                        onChange={(e) => {
                          const value = Math.min(
                            Number(e.target.value) || 0,
                            totalWithIVA - (paymentSplits.TPA || 0),
                          );
                          setPaymentSplits((prev) => ({
                            ...prev,
                            CACHE: value,
                          }));
                        }}
                        className="w-32"
                        placeholder="0,00"
                      />
                      <span className="text-sm text-gray-500">AOA</span>
                    </div>
                  </div>
                </div>

                {/* TPA (Card Machine) */}
                <div className="p-4 border border-gray-200 rounded-lg space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-5 h-5 text-blue-600" />
                      <span className="font-medium">TPA (Multicaixa)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        min="0"
                        max={totalWithIVA}
                        value={paymentSplits.TPA || ""}
                        onChange={(e) => {
                          const value = Math.min(
                            Number(e.target.value) || 0,
                            totalWithIVA - (paymentSplits.CACHE || 0),
                          );
                          setPaymentSplits((prev) => ({
                            ...prev,
                            TPA: value,
                          }));
                        }}
                        className="w-32"
                        placeholder="0,00"
                      />
                      <span className="text-sm text-gray-500">AOA</span>
                    </div>
                  </div>
                </div>

                {/* Payment Status */}
                <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <div className="text-sm text-gray-600">Total Pago:</div>
                    <div className="font-semibold">
                      {(
                        (paymentSplits.CACHE || 0) + (paymentSplits.TPA || 0)
                      ).toLocaleString("pt-PT", {
                        style: "currency",
                        currency: "AOA",
                      })}
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="text-sm text-gray-600">Restante:</div>
                    <div
                      className={`font-semibold ${totalWithIVA - ((paymentSplits.CACHE || 0) + (paymentSplits.TPA || 0)) > 0 ? "text-red-600" : "text-green-600"}`}
                    >
                      {(
                        totalWithIVA -
                        ((paymentSplits.CACHE || 0) + (paymentSplits.TPA || 0))
                      ).toLocaleString("pt-PT", {
                        style: "currency",
                        currency: "AOA",
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Cliente */}
              <div className="space-y-3">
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
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Selecione um cliente" />
                    </SelectTrigger>
                    <SelectContent>
                      <div className="p-2">
                        <Input
                          placeholder="Pesquisar cliente..."
                          value={customerSearch}
                          onChange={(e) => setCustomerSearch(e.target.value)}
                          className="mb-2"
                        />
                      </div>
                      {clients
                        .filter(
                          (client: IClient) =>
                            !customerSearch ||
                            client.name
                              .toLowerCase()
                              .includes(customerSearch.toLowerCase()) ||
                            (client.nif && client.nif.includes(customerSearch)),
                        )
                        .map((client: IClient) => (
                          <SelectItem
                            key={client.id_client}
                            value={client.id_client}
                          >
                            <div className="flex items-center gap-2">
                              <User className="w-4 h-4" />
                              <span>{client.name}</span>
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
                          <span>Adicionar Novo Cliente</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="999">
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4" />
                          <span>Consumidor Final</span>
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
                        <h4 className="font-medium text-violet-800">
                          Novo Cliente
                        </h4>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setIsNewClient(false);
                            setNewClientData({
                              name: "",
                            });
                          }}
                          className="text-violet-600"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                      <div className="space-y-2">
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
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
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
                            <span className="font-medium">
                              {p.name_product}
                            </span>
                          </div>
                          <Badge variant="outline">
                            Disponível: {p.quantity}
                          </Badge>
                        </div>

                        <div className="flex items-center gap-4">
                          <div className="flex-1">
                            <label className="text-xs text-gray-500 mb-1 block">
                              Quantidade
                            </label>
                            <div className="flex items-center gap-2">
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="h-8 w-8 p-0"
                                onClick={() => {
                                  const current =
                                    saleQuantities[p.id_product] || 1;
                                  if (current > 1)
                                    handleQuantityChange(
                                      p.id_product,
                                      current - 1,
                                    );
                                }}
                              >
                                <MinusCircle className="w-4 h-4" />
                              </Button>
                              <Input
                                type="number"
                                min={1}
                                max={Number(p.quantity)}
                                value={saleQuantities[p.id_product] ?? 1}
                                onChange={(e) =>
                                  handleQuantityChange(
                                    p.id_product,
                                    Number(e.target.value),
                                  )
                                }
                                className="w-20 text-center"
                              />
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="h-8 w-8 p-0"
                                onClick={() => {
                                  const current =
                                    saleQuantities[p.id_product] || 1;
                                  if (current < Number(p.quantity))
                                    handleQuantityChange(
                                      p.id_product,
                                      current + 1,
                                    );
                                }}
                              >
                                <PlusCircle className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>

                          <div className="text-right">
                            <label className="text-xs text-gray-500 mb-1 block">
                              Subtotal (+IVA)
                            </label>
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
                  disabled={
                    totalWithIVA !==
                    (paymentSplits.CACHE || 0) + (paymentSplits.TPA || 0)
                  }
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
        <DialogContent className="max-w-5xl min-h-[80vh] max-h-[90vh] overflow-y-auto">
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
