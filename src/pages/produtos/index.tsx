import { ModalCreateProductEKO } from "@/components/modal-product";
import { Pagination } from "@/components/pagination";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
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
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Checkbox } from "@/components/ui/checkbox";
import type {
  CreateProductFormValues,
  Product,
  ProductTotal,
} from "@/interfaces/routes/product";
import { schema } from "@/lib/schema";
import { productRoutes } from "@/modules/services/api/product";
import { useAuthStore } from "@/modules/services/store/auth-store";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Eye,
  PencilIcon,
  PlusCircle,
  Printer,
  Trash2,
  Package,
  AlertTriangle,
  Search,
  Calendar,
  Clock,
  DollarSign,
  TrendingDown,
  X,
  LoaderCircle,
  FileText,
  Download,
  Tag,
  Layers,
  Box,
  CreditCard,
  User,
  RotateCcw,
  Hash,
  ArrowRightLeft
} from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import {
  format,
  parseISO,
  isValid,
  differenceInDays,
  isBefore,
  startOfDay,
} from "date-fns";
import { ptBR } from "date-fns/locale";
import { estoqueRoutes } from "@/modules/services/api/estoque";
import { categoriasRoutes } from "@/modules/services/api/categorias";
import { CategoriaSelect } from "@/components/categoria-select";

/* ============================================================
   Helpers de data
   ============================================================ */
function parseDate(date: string | Date | undefined): Date | null {
  if (!date) return null;
  if (date instanceof Date) return date;
  try {
    const parsed = parseISO(date);
    return isValid(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function formatDateBR(date: string | Date | undefined): string {
  const parsed = parseDate(date);
  if (!parsed) return "-";
  return format(parsed, "dd/MM/yyyy", { locale: ptBR });
}

function formatDateTimeBR(date: string | Date | undefined): string {
  const parsed = parseDate(date);
  if (!parsed) return "-";
  return format(parsed, "dd/MM/yyyy HH:mm", { locale: ptBR });
}

function isDateExpired(date: string | Date | undefined): boolean {
  const parsed = parseDate(date);
  if (!parsed) return true;
  return isBefore(parsed, startOfDay(new Date()));
}

function daysUntilExpiry(date: string | Date | undefined): number {
  const parsed = parseDate(date);
  if (!parsed) return 0;
  return differenceInDays(parsed, new Date());
}

/* ============================================================
   Modal: Detalhes do Produto
   ============================================================ */
const DetalhesProdutoModal = ({
  open,
  onClose,
  produto,
}: {
  open: boolean;
  onClose: () => void;
  produto: Product | null;
}) => {
  if (!produto) return null;

  const formatCurrency = (value: number | string) => {
    const numValue = typeof value === "string" ? parseFloat(value) : value;
    return numValue.toLocaleString("pt-PT", {
      style: "currency",
      currency: "AOA",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const formatDate = (date: string | Date | undefined) => {
    return formatDateBR(date);
  };

  const getStatusInfo = () => {
    const today = new Date();
    const validateDate = parseDate(produto.date_validate);
    const isExpired = validateDate ? isBefore(validateDate, today) : true;
    const quantity = parseInt(produto.quantity);

    if (isExpired) {
      return {
        text: "Expirado",
        color: "text-red-600",
        bg: "bg-red-100",
        icon: <AlertTriangle className="w-5 h-5" />,
      };
    }
    if (quantity === 0) {
      return {
        text: "Esgotado",
        color: "text-orange-600",
        bg: "bg-orange-100",
        icon: <AlertTriangle className="w-5 h-5" />,
      };
    }
    if (quantity < 10) {
      return {
        text: "Estoque Baixo",
        color: "text-yellow-600",
        bg: "bg-yellow-100",
        icon: <TrendingDown className="w-5 h-5" />,
      };
    }
    return {
      text: "Disponível",
      color: "text-green-600",
      bg: "bg-green-100",
      icon: <Package className="w-5 h-5" />,
    };
  };

  const status = getStatusInfo();
  const totalValue = parseFloat(produto.price) * parseInt(produto.quantity);
  const daysLeft = daysUntilExpiry(produto.date_validate);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] max-h-[550px] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Package className="w-5 h-5 text-violet-600" />
            Detalhes do Produto
          </DialogTitle>
          <DialogDescription>
            Informações completas do produto cadastrado
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-4">
          <div className={`${status.bg} rounded-lg p-4 flex items-center gap-3`}>
            <div className={`${status.color}`}>{status.icon}</div>
            <div>
              <p className={`text-sm font-semibold ${status.color}`}>
                Status: {status.text}
              </p>
              {status.text === "Estoque Baixo" && (
                <p className="text-xs text-gray-600 mt-1">
                  Recomendamos repor o estoque em breve
                </p>
              )}
              {status.text === "Expirado" && (
                <p className="text-xs text-gray-600 mt-1">
                  Produto fora da validade, recomenda-se descarte
                </p>
              )}
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-start gap-3 pb-3 border-b">
              <div className="p-2 bg-violet-100 rounded-lg">
                <Tag className="w-4 h-4 text-violet-600" />
              </div>
              <div className="flex-1">
                <p className="text-xs text-gray-500">Nome do Produto</p>
                <p className="font-medium text-gray-900">
                  {produto.name_product}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 pb-3 border-b">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Layers className="w-4 h-4 text-blue-600" />
              </div>
              <div className="flex-1">
                <p className="text-xs text-gray-500">Categoria</p>
                <p className="font-medium text-gray-900">{produto.category}</p>
              </div>
            </div>

            <div className="flex items-start gap-3 pb-3 border-b">
              <div className="p-2 bg-green-100 rounded-lg">
                <DollarSign className="w-4 h-4 text-green-600" />
              </div>
              <div className="flex-1">
                <p className="text-xs text-gray-500">Preço Unitário</p>
                <p className="font-medium text-gray-900">
                  {formatCurrency(produto.price)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 pb-3 border-b">
              <div className="p-2 bg-orange-100 rounded-lg">
                <Box className="w-4 h-4 text-orange-600" />
              </div>
              <div className="flex-1">
                <p className="text-xs text-gray-500">Quantidade em Estoque</p>
                <p className="font-medium text-gray-900">
                  {produto.quantity} unidades
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 pb-3 border-b">
              <div className="p-2 bg-purple-100 rounded-lg">
                <CreditCard className="w-4 h-4 text-purple-600" />
              </div>
              <div className="flex-1">
                <p className="text-xs text-gray-500">Valor Total em Estoque</p>
                <p className="font-medium text-gray-900">
                  {formatCurrency(totalValue)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 pb-3 border-b">
              <div className="p-2 bg-red-100 rounded-lg">
                <Calendar className="w-4 h-4 text-red-600" />
              </div>
              <div className="flex-1">
                <p className="text-xs text-gray-500">Data de Validade</p>
                <p className="font-medium text-gray-900">
                  {formatDate(produto.date_validate)}
                </p>
                {daysLeft > 0 && daysLeft <= 30 && (
                  <p className="text-xs text-yellow-600 mt-1">
                    Atenção: Faltam {daysLeft} dias para expirar
                  </p>
                )}
                {daysLeft <= 0 && daysLeft > -365 && (
                  <p className="text-xs text-red-600 mt-1">
                    Produto expirado há {Math.abs(daysLeft)} dias
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-start gap-3 pb-3 border-b">
              <div className="p-2 bg-gray-100 rounded-lg">
                <Clock className="w-4 h-4 text-gray-600" />
              </div>
              <div className="flex-1">
                <p className="text-xs text-gray-500">Data de Cadastro</p>
                <p className="font-medium text-gray-900">
                  {formatDate(produto.created_at)}
                </p>
              </div>
            </div>

            {produto.user_id && (
              <div className="flex items-start gap-3">
                <div className="p-2 bg-indigo-100 rounded-lg">
                  <User className="w-4 h-4 text-indigo-600" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-gray-500">
                    Responsável pelo Cadastro
                  </p>
                  <p className="font-medium text-gray-900">{produto.user_id}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Fechar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

/* ============================================================
   Modal: Visualizar / Imprimir Produtos
   ============================================================ */
const VisualizarProdutosModal = ({
  open,
  onClose,
  produtos,
  onPrintComplete,
}: {
  open: boolean;
  onClose: () => void;
  produtos: Product[];
  onPrintComplete?: () => void;
}) => {
  const printRef = useRef<HTMLDivElement>(null);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);

  const formatCurrency = (value: number | string) => {
    const numValue = typeof value === "string" ? parseFloat(value) : value;
    return numValue.toLocaleString("pt-PT", {
      style: "currency",
      currency: "AOA",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const getStatusBadge = (
    quantity: number,
    dateValidate: string | Date | undefined,
  ) => {
    const isExpired = isDateExpired(dateValidate);

    if (isExpired) {
      return { text: "Expirado", color: "text-red-600", bg: "bg-red-50" };
    }
    if (quantity === 0) {
      return { text: "Esgotado", color: "text-orange-600", bg: "bg-orange-50" };
    }
    if (quantity < 10) {
      return {
        text: "Estoque Baixo",
        color: "text-yellow-600",
        bg: "bg-yellow-50",
      };
    }
    return { text: "Disponível", color: "text-green-600", bg: "bg-green-50" };
  };

  const generatePDF = async () => {
    if (!printRef.current) return;

    setIsGeneratingPDF(true);
    try {
      const canvas = await html2canvas(printRef.current, {
        scale: 4,
        backgroundColor: "#ffffff",
        logging: false,
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: "a4",
      });

      const imgWidth = 297;
      const pageHeight = 210;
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

      pdf.save(`Lista_Produtos_${new Date().toISOString().split("T")[0]}.pdf`);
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
          if (onPrintComplete) {
            onPrintComplete();
          }
          toast.success("Lista enviada para impressão!");
        }, 1000);
      }
    } catch (error) {
      toast.error("Erro ao imprimir lista!");
      setIsPrinting(false);
    }
  };

  const generatePrintContent = () => {
    const totalValue = produtos.reduce(
      (acc, p) => acc + parseFloat(p.price) * parseInt(p.quantity),
      0,
    );
    const totalItems = produtos.length;
    const totalQuantity = produtos.reduce(
      (acc, p) => acc + parseInt(p.quantity),
      0,
    );

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <title>Lista de Produtos - EKO</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { font-family: 'Courier New', monospace; font-size: 11px; line-height: 1.4; padding: 20px; background: white; }
            .container { max-width: 280mm; margin: 0 auto; background: white; }
            .header { text-align: center; border-bottom: 2px solid #000; padding-bottom: 15px; margin-bottom: 20px; }
            .empresa-nome { font-size: 20px; font-weight: bold; margin-bottom: 5px; color: #4f46e5; }
            .empresa-info { font-size: 10px; color: #555; margin-top: 5px; }
            .titulo-relatorio { font-size: 18px; font-weight: bold; text-align: center; margin: 20px 0; color: #1f2937; }
            .info-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px; margin-bottom: 20px; padding: 15px; background: #f8fafc; border-radius: 8px; }
            .info-card { text-align: center; padding: 10px; border-right: 1px solid #e2e8f0; }
            .info-card:last-child { border-right: none; }
            .info-card h4 { font-size: 11px; font-weight: bold; color: #64748b; margin-bottom: 5px; }
            .info-card p { font-size: 16px; font-weight: bold; color: #4f46e5; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            th { background: #f1f5f9; padding: 10px; text-align: left; font-weight: bold; font-size: 10px; border: 1px solid #e2e8f0; }
            td { padding: 8px; text-align: left; border: 1px solid #e2e8f0; font-size: 10px; }
            .text-right { text-align: right; }
            .text-center { text-align: center; }
            .footer { margin-top: 30px; padding-top: 15px; border-top: 1px dashed #cbd5e1; text-align: center; font-size: 9px; color: #64748b; }
            .status-badge { display: inline-block; padding: 2px 6px; border-radius: 4px; font-size: 9px; font-weight: bold; }
            @media print { body { padding: 0; margin: 0; } .no-print { display: none; } }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <div class="empresa-nome">EKO - COMÉRCIO GERAL (SU), LDA</div>
              <div class="empresa-info">NIF: 5003862524 | Tel: +244 923 456 789</div>
              <div class="empresa-info">Rua Bairro Tala Hady, Nº A, Município do Cazenga - LUANDA, ANGOLA</div>
            </div>
            <div class="titulo-relatorio">RELATÓRIO DE ESTOQUE - PRODUTOS</div>
            <div class="info-grid">
              <div class="info-card"><h4>Total de Produtos</h4><p>${totalItems}</p></div>
              <div class="info-card"><h4>Quantidade em Estoque</h4><p>${totalQuantity} unidades</p></div>
              <div class="info-card"><h4>Valor Total do Estoque</h4><p>${totalValue.toLocaleString("pt-PT", { style: "currency", currency: "AOA", maximumFractionDigits: 0 })}</p></div>
            </div>
            <table>
              <thead>
                <tr><th>#</th><th>Nome do Produto</th><th>Categoria</th><th class="text-right">Preço Unit.</th><th class="text-right">Quantidade</th><th class="text-right">Valor Total</th><th>Validade</th><th>Status</th></tr>
              </thead>
              <tbody>
                ${produtos
        .map((p, index) => {
          const status = getStatusBadge(
            parseInt(p.quantity),
            p.date_validate,
          );
          const totalProduto =
            parseFloat(p.price) * parseInt(p.quantity);
          return `
                    <tr>
                      <td class="text-center">${index + 1}</td>
                      <td>${p.name_product}</td>
                      <td>${p.category}</td>
                      <td class="text-right">${formatCurrency(p.price)}</td>
                      <td class="text-right">${p.quantity}</td>
                      <td class="text-right">${formatCurrency(totalProduto)}</td>
                      <td class="text-center">${formatDateBR(p.date_validate)}</td>
                      <td class="text-center"><span class="status-badge" style="background: ${status.bg === "bg-red-50"
              ? "#fee2e2"
              : status.bg === "bg-orange-50"
                ? "#ffedd5"
                : status.bg === "bg-yellow-50"
                  ? "#fef9c3"
                  : "#dcfce7"
            }; color: ${status.color === "text-red-600"
              ? "#dc2626"
              : status.color === "text-orange-600"
                ? "#ea580c"
                : status.color === "text-yellow-600"
                  ? "#ca8a04"
                  : "#16a34a"
            }">${status.text}</span></td>
                    </tr>
                  `;
        })
        .join("")}
              </tbody>
            </table>
            <div class="footer">
              <p>Documento gerado em ${formatDateTimeBR(new Date())}</p>
              <p>Este documento é válido para consulta de estoque e gestão de produtos</p>
              <p>Sistema de Gestão EKO - Todos os direitos reservados</p>
            </div>
          </div>
        </body>
      </html>
    `;
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto p-0 bg-white">
        <div className="sticky top-0 z-10 bg-white border-b px-6 py-4 flex justify-between items-center">
          <DialogHeader className="p-0">
            <DialogTitle className="flex items-center gap-2 text-xl">
              <FileText className="w-5 h-5 text-violet-600" />
              Visualizar Lista de Produtos
            </DialogTitle>
            <DialogDescription>
              Visualize e imprima o relatório completo de produtos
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
              {isGeneratingPDF ? "Gerando..." : "Download PDF"}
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

        <div ref={printRef} className="p-6 bg-white">
          <div className="text-center border-b pb-6 mb-6">
            <h1 className="text-2xl font-bold text-violet-600">
              EKO - COMÉRCIO GERAL (SU), LDA
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              NIF: 5003862524 | Tel: +244 923 456 789
            </p>
            <p className="text-sm text-gray-500">
              Rua Bairro Tala Hady, Nº A, Município do Cazenga - LUANDA, ANGOLA
            </p>
          </div>
          <h2 className="text-xl font-bold text-center text-gray-800 mb-6">
            RELATÓRIO DE ESTOQUE - PRODUTOS
          </h2>

          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-gradient-to-r from-violet-50 to-purple-50 rounded-lg p-4 text-center">
              <p className="text-xs text-gray-600">Total de Produtos</p>
              <p className="text-2xl font-bold text-violet-600">
                {produtos.length}
              </p>
            </div>
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-4 text-center">
              <p className="text-xs text-gray-600">Quantidade em Estoque</p>
              <p className="text-2xl font-bold text-green-600">
                {produtos.reduce((acc, p) => acc + parseInt(p.quantity), 0)} un.
              </p>
            </div>
            <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg p-4 text-center">
              <p className="text-xs text-gray-600">Valor Total do Estoque</p>
              <p className="text-2xl font-bold text-blue-600">
                {produtos
                  .reduce(
                    (acc, p) =>
                      acc + parseFloat(p.price) * parseInt(p.quantity),
                    0,
                  )
                  .toLocaleString("pt-PT", {
                    style: "currency",
                    currency: "AOA",
                    maximumFractionDigits: 0,
                  })}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <Table className="border">
              <TableHeader className="bg-gray-100">
                <TableRow>
                  <TableHead className="text-xs font-semibold">#</TableHead>
                  <TableHead className="text-xs font-semibold">Nome</TableHead>
                  <TableHead className="text-xs font-semibold">
                    Categoria
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-right">
                    Preço Unit.
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-right">
                    Quantidade
                  </TableHead>
                  <TableHead className="text-xs font-semibold text-right">
                    Valor Total
                  </TableHead>
                  <TableHead className="text-xs font-semibold">
                    Validade
                  </TableHead>
                  <TableHead className="text-xs font-semibold">
                    Status
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {produtos.map((p, index) => {
                  const status = getStatusBadge(
                    parseInt(p.quantity),
                    p.date_validate,
                  );
                  const totalProduto =
                    parseFloat(p.price) * parseInt(p.quantity);
                  return (
                    <TableRow key={p.id_product}>
                      <TableCell className="text-xs text-center">
                        {index + 1}
                      </TableCell>
                      <TableCell className="text-xs font-medium">
                        {p.name_product}
                      </TableCell>
                      <TableCell className="text-xs">
                        <Badge variant="outline" className="bg-gray-50">
                          {p.category}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-right">
                        {formatCurrency(p.price)}
                      </TableCell>
                      <TableCell className="text-xs text-right font-medium">
                        {p.quantity}
                      </TableCell>
                      <TableCell className="text-xs text-right font-medium text-violet-600">
                        {formatCurrency(totalProduto)}
                      </TableCell>
                      <TableCell className="text-xs text-center">
                        {formatDateBR(p.date_validate)}
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={`${status.bg} ${status.color} border-0`}
                        >
                          {status.text}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          <div className="border-t pt-4 mt-6 text-center text-xs text-gray-500">
            <p>Documento gerado em {formatDateTimeBR(new Date())}</p>
            <p className="mt-2">
              Este documento é válido para consulta de estoque e gestão de
              produtos
            </p>
            <p className="mt-1">
              Sistema de Gestão EKO - Todos os direitos reservados
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};


/* ============================================================
   Modal: Devolver Produto ao Estoque
   ============================================================ */
const DevolverEstoqueModal = ({
  open,
  onClose,
  produto,
  quantity,
  setQuantity,
  reason,
  setReason,
  onConfirm,
  isPending,
  productExistsInEstoque
}: {
  open: boolean;
  onClose: () => void;
  produto: Product | null;
  quantity: number;
  setQuantity: (v: number) => void;
  reason: string;
  setReason: (v: string) => void;
  onConfirm: () => void;
  isPending: boolean;
  productExistsInEstoque: boolean;
}) => {
  if (!produto) return null;

  const currentQty = parseInt(produto.quantity);
  const newQty = currentQty - quantity;
  const isExpired = isDateExpired(produto.date_validate);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <div className="p-2 bg-green-100 rounded-lg">
              <RotateCcw className="w-5 h-5 text-green-600" />
            </div>
            Devolver ao Estoque
          </DialogTitle>
          <DialogDescription>
            Adicione unidades de volta ao estoque deste produto
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-2">
          {/* Info do produto */}
          <div className="bg-gray-50 rounded-lg p-4 space-y-2 border">
            <div className="flex items-center gap-2">
              <Package className="w-4 h-4 text-violet-600" />
              <span className="font-medium text-gray-900">
                {produto.name_product}
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-600">
              <Tag className="w-3 h-3" />
              {produto.category}
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-600">
              <Calendar className="w-3 h-3" />
              Validade: {formatDateBR(produto.date_validate)}
              {isExpired && (
                <Badge className="bg-red-100 text-red-700 border-0 text-[10px] ml-1">
                  Expirado
                </Badge>
              )}
            </div>
          </div>

          {/* Estoque atual */}
          <div className="grid grid-cols-3 gap-3 items-center">
            <div className="text-center p-3 bg-gray-50 rounded-lg border">
              <p className="text-[10px] text-gray-500 uppercase tracking-wide">
                Quantidade Atual
              </p>
              <p className="text-xl font-bold text-gray-700">{currentQty}</p>
            </div>

            <div className="flex items-center justify-center">
              <ArrowRightLeft className="w-6 h-6 text-green-600" />
            </div>

            <div className="text-center p-3 bg-green-50 rounded-lg border border-green-200">
              <p className="text-[10px] text-green-600 uppercase tracking-wide">
                Quantidade Após Devolução
              </p>
              <p className="text-xl font-bold text-green-700">{newQty}</p>
            </div>
          </div>

          {/* Campo: quantidade */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">

              <Label className="text-sm font-medium flex items-center gap-2">
                <Hash className="w-4 h-4 text-green-600" />
                Quantidade a devolver
              </Label>
              <Input
                type="number"
                min={1}
                value={quantity || ""}
                onChange={(e) => setQuantity(parseInt(e.target.value) || 0)}
                className="focus-visible:ring-green-500 text-lg font-semibold"
                placeholder="Ex: 10"
              />
              {quantity <= 0 && (
                <p className="text-xs text-red-500">
                  Informe uma quantidade maior que zero.
                </p>
              )}
            </div>
            {/* Campo: motivo */}
            <div className="space-y-2">
              <Label className="text-sm font-medium flex items-center gap-2">
                <FileText className="w-4 h-4 text-gray-500" />
                Motivo (opcional)
              </Label>
              <Input
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Ex: Devolução de cliente, reposição, erro de cadastro..."
                className="focus-visible:ring-green-500"
              />
            </div>
          </div>


          {/* Atalhos rápidos */}
          <div className="flex gap-2 flex-wrap pt-1">
            {[1, 5, 10, 50, 100, 200, 1000].map((q) => (
              <Button
                key={q}
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setQuantity(q)}
                className="h-7 text-xs border-green-200 text-green-700 hover:bg-green-50"
              >
                -{q}
              </Button>
            ))}
          </div>


          {/* Aviso se expirado */}
          {isExpired && (
            <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
              <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-red-700">
                <strong>Atenção:</strong> Este produto está fora da validade.
                Devolvê-lo ao estoque não o torna vendável — recomenda-se
                descarte.
              </p>
            </div>
          )}
        </div>

        {productExistsInEstoque && (
          <div className="flex items-start gap-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <AlertTriangle className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-blue-700">
              <strong>Info:</strong> Este produto já existe no estoque. As{" "}
              {quantity} unidade(s) serão <strong>somadas</strong> ao total existente.
            </p>
          </div>
        )}


        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isPending}
            className="flex-1"
          >
            Cancelar
          </Button>
          <Button
            onClick={onConfirm}
            disabled={isPending || quantity <= 0}
            className="flex-1 bg-green-600 hover:bg-green-700 text-white"
          >
            {isPending ? (
              <>
                <LoaderCircle className="w-4 h-4 mr-2 animate-spin" />
                A devolver...
              </>
            ) : (
              <>
                <RotateCcw className="w-4 h-4 mr-2" />
                Devolver {quantity || 0} un.
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

/* ============================================================
   Página principal: Produtos (com eliminação em lote)
   ============================================================ */
export const Produtos = () => {
  const queryClient = useQueryClient();
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const [isModalProductOpen, setIsModalProductOpen] = useState(false);
  const [, setProductToEdit] = useState<Product | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [printModalOpen, setPrintModalOpen] = useState(false);
  const { user } = useAuthStore();

  /* ── Estado: eliminação individual ─────────────────────── */
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  /* ── Estado: eliminação em lote (NOVO) ─────────────────── */
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isBulkDeleteModalOpen, setIsBulkDeleteModalOpen] = useState(false);
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);


  /* ── Estado: devolver ao estoque (NOVO) ────────────────── */
  const [isRestockModalOpen, setIsRestockModalOpen] = useState(false);
  const [restockQuantity, setRestockQuantity] = useState<number>(0);
  const [restockReason, setRestockReason] = useState<string>("");
  const [isRestocking, setIsRestocking] = useState(false);
  const [productToRestock, setProductToRestock] = useState<Product | null>(null);


  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    control,
    reset,
  } = useForm<CreateProductFormValues>({
    resolver: zodResolver(schema),
  });

  const { data: getAllProducts, isLoading } = useQuery({
    queryKey: ["getAllProducts"],
    queryFn: async () => {
      const response = await productRoutes.getAll();
      return response;
    },
  });

  const { data: categorias } = useQuery({
    queryKey: ["categorias"],
    queryFn: async () => {
      const response = await categoriasRoutes.getAll();
      return response;
    },
  });

  const handleRegisterProduct = () => {
    setIsModalProductOpen(true);
  };

  const handleViewDetails = (product: Product) => {
    setSelectedProduct(product);
    setIsDetailsModalOpen(true);
  };

  /* ── Eliminação individual ─────────────────────────────── */
  const handleDeleteClick = (product: Product) => {
    setProductToDelete(product);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!productToDelete) return;

    setIsDeleting(true);
    try {
      await productRoutes.deleteProduct(productToDelete.id_product);
      toast.success(
        `Produto "${productToDelete.name_product}" eliminado com sucesso!`,
      );
      queryClient.invalidateQueries({ queryKey: ["getAllProducts"] });
      setIsDeleteModalOpen(false);
      setProductToDelete(null);

      // Remove da seleção caso estivesse selecionado
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(productToDelete.id_product);
        return next;
      });
    } catch (error: any) {
      const message =
        error?.response?.data?.error ||
        error?.response?.data?.message ||
        "Erro ao eliminar produto!";
      toast.error(message);
    } finally {
      setIsDeleting(false);
    }
  };

  /* ── Seleção múltipla (NOVO) ───────────────────────────── */
  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = (ids: string[]) => {
    setSelectedIds((prev) => {
      const allSelected = ids.every((id) => prev.has(id));
      if (allSelected) {
        // Desmarca apenas os IDs da página atual
        const next = new Set(prev);
        ids.forEach((id) => next.delete(id));
        return next;
      } else {
        // Marca todos os IDs da página atual
        const next = new Set(prev);
        ids.forEach((id) => next.add(id));
        return next;
      }
    });
  };

  const clearSelection = () => setSelectedIds(new Set());

  /* ── Eliminação em lote (NOVO) ─────────────────────────── */
  const handleBulkDeleteClick = () => {
    if (selectedIds.size === 0) return;
    setIsBulkDeleteModalOpen(true);
  };

  const handleConfirmBulkDelete = async () => {
    if (selectedIds.size === 0) return;

    setIsBulkDeleting(true);
    const idsArray = Array.from(selectedIds);

    try {
      const results = await Promise.allSettled(
        idsArray.map((id) => productRoutes.deleteProduct(id)),
      );

      const succeeded = results.filter(
        (r) => r.status === "fulfilled",
      ).length;
      const failed = results.filter((r) => r.status === "rejected").length;

      if (succeeded > 0) {
        queryClient.invalidateQueries({ queryKey: ["getAllProducts"] });
      }

      if (failed === 0) {
        toast.success(`${succeeded} produto(s) eliminado(s) com sucesso!`);
      } else if (succeeded === 0) {
        toast.error(
          `Nenhum produto foi eliminado. ${failed} falha(s).`,
        );
      } else {
        toast.warning(
          `${succeeded} eliminado(s), ${failed} falha(s). Verifique o console.`,
        );
      }

      if (failed > 0) {
        const erros = results
          .map((r, i) =>
            r.status === "rejected"
              ? { id: idsArray[i], motivo: r.reason }
              : null,
          )
          .filter(Boolean);
        console.error("[BulkDelete] Falhas:", erros);
      }

      setSelectedIds(new Set());
      setIsBulkDeleteModalOpen(false);
    } catch (error) {
      console.error("[BulkDelete] Erro inesperado:", error);
      toast.error("Erro inesperado ao eliminar produtos!");
    } finally {
      setIsBulkDeleting(false);
    }
  };

  const role = user?.role?.toUpperCase();

  const handleEdit = (p: Product) => {
    setProductToEdit(p);
    setValue("id_product", p.id_product);
    setValue("name", p.name_product);
    setValue("price", p.price);
    setValue("preco_compra", p.preco_compra ?? "0");
    setValue("quantity", p.quantity);
    setValue("category", p.category);
    setValue("categoriaId", p.categoriaId ?? "");
    setValue(
      "date_validate",
      p.date_validate
        ? format(parseDate(p.date_validate) || new Date(), "yyyy-MM-dd")
        : "",
    );
    setIsEditModalOpen(true);
  };

  /* ── Handlers: devolver ao estoque (NOVO) ──────────────── */
  const handleRestockClick = (product: Product) => {
    setProductToRestock(product);
    const currentQty = parseInt(product.quantity);
    setRestockQuantity(currentQty === 0 ? 10 : 1);
    setRestockReason("");
    setIsRestockModalOpen(true);
  };

  const closeRestockModal = () => {
    setIsRestockModalOpen(false);
    setRestockQuantity(0);
    setRestockReason("");
    setIsRestocking(false);
    setProductToRestock(null);
  };

  const handleConfirmRestock = async () => {
    if (!productToRestock) return;
    if (restockQuantity <= 0) {
      toast.error("A quantidade a devolver deve ser maior que zero!");
      return;
    }

    setIsRestocking(true);
    try {
      await handleRestock.mutateAsync({
        product: productToRestock,
        quantity: restockQuantity,
        reason: restockReason.trim() || undefined,
      });
    } finally {
      setIsRestocking(false);
    }
  };

  const handleSaveEdit = useMutation({
    mutationFn: async (p: Product) => {
      const { id_product, ...data } = p;

      let dateValidate: Date;
      if (data.date_validate) {
        const parsedDate = parseDate(data.date_validate);
        if (parsedDate && isValid(parsedDate)) {
          dateValidate = parsedDate;
        } else {
          dateValidate = new Date();
        }
      } else {
        dateValidate = new Date();
        dateValidate.setFullYear(dateValidate.getFullYear() + 1);
      }

      let createdAt: string;

      if (data.created_at) {
        createdAt = data.created_at;
      } else {
        createdAt = new Date().toISOString();
      }

      const updateData = {
        name_product: data.name_product,
        category: data.category,
        categoriaId: data.categoriaId || "",
        preco_compra: data.preco_compra || "",
        price: data.price,
        quantity: data.quantity,
        date_validate: dateValidate,
        estado: data.estado,
        user_id: data.user_id || "",
        created_at: createdAt,
        updated_at: new Date().toISOString(),
        logo: data.logo || null,
      };

      return await productRoutes.updateProduct(id_product, updateData);
    },
    onSuccess: async () => {
      toast.success("Produto editado com sucesso!");
      await queryClient.invalidateQueries({ queryKey: ["getAllProducts"] });
      setIsEditModalOpen(false);
      reset();
    },
    onError: () => {
      toast.error("Erro ao editar produto!");
    },
  });

  const { data: estoqueData } = useQuery({
    queryKey: ["estoque"],
    queryFn: async () => {
      const response = await estoqueRoutes.getAll();
      return response;
    }
  })
  const handleRestock = useMutation({
    mutationFn: async ({
      product,
      quantity,
      reason,
    }: {
      product: Product;
      quantity: number;
      reason?: string;
    }) => {
      // ─────────────────────────────────────────────────────
      // 0. Validação: não pode transferir mais do que tem
      // ─────────────────────────────────────────────────────
      const currentProductQty = parseInt(product.quantity);
      if (quantity > currentProductQty) {
        throw new Error(
          `Não pode transferir ${quantity} unidade(s). A loja só tem ${currentProductQty} unidade(s).`
        );
      }

      // ─────────────────────────────────────────────────────
      // 1. Verifica se já existe no Estoque
      // ─────────────────────────────────────────────────────
      const existingInEstoque = estoqueData?.find(
        (e: any) =>
          e.name?.toLowerCase().trim() ===
          product.name_product?.toLowerCase().trim(),
      );

      // ─────────────────────────────────────────────────────
      // 2. Determina o categoriaId
      // ─────────────────────────────────────────────────────
      let categoriaId =
        existingInEstoque?.categoriaId ||
        product.categoriaId;

      if (!categoriaId && categorias && product.category) {
        const categoriaEncontrada = categorias.find((c: any) =>
          c.nome?.toLowerCase().trim() === product.category?.toLowerCase().trim()
        );
        categoriaId = categoriaEncontrada?.id;
      }

      if (!categoriaId) {
        throw new Error(
          `A categoria "${product.category}" não foi encontrada. Verifique se está registada.`
        );
      }

      // ─────────────────────────────────────────────────────
      // 3. Atualiza/Cria no ESTOQUE (AUMENTA)
      // ─────────────────────────────────────────────────────
      let estoqueResult;

      if (existingInEstoque) {
        // ── Já existe → SOMA à quantidade ──
        const newEstoqueQty = parseInt(existingInEstoque.quantity) + quantity;

        const updatePayload = {
          name: existingInEstoque.name,
          category: existingInEstoque.category || "Sem Categoria",
          categoriaId,
          price: String(existingInEstoque.price),
          preco_compra: existingInEstoque.preco_compra || product.preco_compra || "0",
          quantity: String(newEstoqueQty),
          date_validate: new Date(
            existingInEstoque.date_validate ?? new Date(),
          ).toISOString(),
        };

        estoqueResult = await estoqueRoutes.updateProduct(
          existingInEstoque.id_estoque,
          updatePayload as any,
        );

      } else {
        const createPayload = {
          name: product.name_product,
          category: product.category || "Sem Categoria",
          categoriaId,
          price: String(product.price),
          preco_compra: product.preco_compra || "0",
          quantity: String(quantity),
          date_validate: new Date(product?.date_validate ?? new Date()).toISOString(),
          user_id: user?.id_user || "",
        };

        estoqueResult = await estoqueRoutes.createProduct(createPayload as any);
      }

      const newProductQty = currentProductQty - quantity;

      if (newProductQty <= 0) {
        await productRoutes.deleteProduct(product.id_product);
      } else {
        await productRoutes.updateProduct(product.id_product, {
          name_product: product.name_product,
          category: product.category,
          categoriaId: product.categoriaId || "",
          preco_compra: product.preco_compra || "0",
          price: product.price,
          quantity: String(newProductQty),
          date_validate: product.date_validate ? new Date(product.date_validate) : new Date(),
          estado: product.estado,
          created_at: product.created_at || new Date().toISOString(),
          updated_at: new Date().toISOString(),
          logo: null,
        });
      }

      return {
        mode: existingInEstoque ? ("updated" as const) : ("created" as const),
        estoqueResult,
        product,
        quantity,
        newEstoqueQty: existingInEstoque
          ? parseInt(existingInEstoque.quantity) + quantity
          : quantity,
        newProductQty,
        reason,
      };
    },
    onSuccess: async ({ mode, product, quantity, newProductQty, newEstoqueQty, reason }) => {
      if (mode === "created") {
        toast.success(
          `"${product.name_product}" adicionado ao estoque com ${quantity} unidade(s)!`,
          {
            description: reason
              ? `Motivo: ${reason}`
              : "Novo registo criado no estoque",
          },
        );
      } else {
        toast.success(
          `+${quantity} unidade(s) de "${product.name_product}" adicionada(s) ao estoque!`,
          {
            description: `Novo total: ${newProductQty}, Em estoque ${newEstoqueQty} un.${reason ? ` | Motivo: ${reason}` : ""
              }`,
          },
        );
      }

      // Invalida AMBAS as queries
      await queryClient.invalidateQueries({ queryKey: ["getAllProducts"] });
      await queryClient.invalidateQueries({ queryKey: ["estoque"] });

      closeRestockModal();
    },
    onError: (error: any) => {
      const message =
        error?.message ||
        error?.response?.data?.error ||
        error?.response?.data?.message ||
        "Erro ao devolver produto ao estoque!";
      toast.error(message, { duration: 8000 });
    },
  });

  const onSubmit = async (data: CreateProductFormValues) => {
    const validateDate = parseDate(data.date_validate);
    const today = new Date();
    const isExpired = validateDate ? isBefore(validateDate, today) : false;

    let safeDateValidate: Date;
    if (validateDate && isValid(validateDate)) {
      safeDateValidate = validateDate;
    } else {
      safeDateValidate = new Date();
      safeDateValidate.setFullYear(safeDateValidate.getFullYear() + 1);
    }

    handleSaveEdit.mutate({
      id_product: data.id_product!,
      name_product: data.name,
      category: data.category,
      categoriaId: data.categoriaId || "",          
      preco_compra: data.preco_compra || "0",        
      price: data.price,
      quantity: data.quantity,
      created_at: new Date().toISOString(),
      estado: isExpired ? "EXPIRADO" : "NAO_VENDIDO",
      updated_at: new Date().toISOString(),
      date_validate: safeDateValidate,
      logo: null,
      user_id: "",
    });
  };

  const filteredProducts = getAllProducts?.filter(
    (p: Product) =>
      p.name_product?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.category?.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  /* Produtos com estoque > 0 (aplicado na paginação) */
  const visibleProducts = useMemo(() => {
    return filteredProducts || [];
  }, [filteredProducts]);

  /* IDs da página atual (para o "selecionar todos") */
  const currentPageProducts = useMemo(() => {
    return visibleProducts.slice(
      (currentPage - 1) * itemsPerPage,
      currentPage * itemsPerPage,
    );
  }, [visibleProducts, currentPage]);

  const currentPageIds = useMemo(
    () => currentPageProducts.map((p: any) => p.id_product),
    [currentPageProducts],
  );

  const allOnPageSelected =
    currentPageIds.length > 0 &&
    currentPageIds.every((id: any) => selectedIds.has(id));

  const totalProducts = getAllProducts?.length || 0;
  const totalValue =
    getAllProducts?.reduce((acc: number, p: ProductTotal) => {
      return acc + (parseFloat(p.price) || 0) * (parseFloat(p.quantity) || 0);
    }, 0) || 0;
  const expiredProducts =
    getAllProducts?.filter((p: Product) => isDateExpired(p.date_validate))
      .length || 0;
  const lowStockProducts =
    getAllProducts?.filter((p: Product) => parseInt(p.quantity) < 10).length ||
    0;

  // Antes do return, calcula:
  const productExistsInEstoque = useMemo(() => {
    if (!productToRestock || !estoqueData) return false;
    return !!estoqueData.find(
      (e: any) =>
        e.name?.toLowerCase().trim() ===
        productToRestock.name_product?.toLowerCase().trim()
    );
  }, [productToRestock, estoqueData]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-violet-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
            Produtos
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Gerencie o estoque e produtos do sistema
          </p>
        </div>
        {role === "ADMINISTRADOR" && (
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setPrintModalOpen(true)}
              className="border-0 shadow-sm bg-white hover:bg-gray-50"
            >
              <Printer className="w-4 h-4 mr-2" />
              Imprimir
            </Button>
            <Button
              onClick={handleRegisterProduct}
              className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white shadow-lg shadow-violet-200"
            >
              <PlusCircle className="w-4 h-4 mr-2" />
              Novo Produto
            </Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-0 shadow-sm bg-gradient-to-br from-white to-violet-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Total de Produtos</p>
                <p className="text-2xl font-bold text-violet-700">
                  {totalProducts}
                </p>
              </div>
              <div className="p-2 bg-violet-100 rounded-lg">
                <Package className="w-5 h-5 text-violet-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm bg-gradient-to-br from-white to-green-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Valor em Estoque</p>
                <p className="text-2xl font-bold text-green-700">
                  {totalValue.toLocaleString("pt-PT", {
                    style: "currency",
                    currency: "AOA",
                    maximumFractionDigits: 0,
                  })}
                </p>
              </div>
              <div className="p-2 bg-green-100 rounded-lg">
                <DollarSign className="w-5 h-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm bg-gradient-to-br from-white to-red-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Produtos Expirados</p>
                <p className="text-2xl font-bold text-red-700">
                  {expiredProducts}
                </p>
              </div>
              <div className="p-2 bg-red-100 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm bg-gradient-to-br from-white to-yellow-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600">Estoque Baixo</p>
                <p className="text-2xl font-bold text-yellow-700">
                  {lowStockProducts}
                </p>
              </div>
              <div className="p-2 bg-yellow-100 rounded-lg">
                <TrendingDown className="w-5 h-5 text-yellow-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ── Barra de ações em lote (NOVO) ──────────────────── */}
      {selectedIds.size > 0 && (
        <div className="flex items-center justify-between gap-3 bg-violet-50 border-2 border-violet-200 rounded-lg p-3 shadow-sm">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-violet-600 text-white flex items-center justify-center text-sm font-bold">
              {selectedIds.size}
            </div>
            <span className="text-sm font-medium text-violet-900">
              {selectedIds.size === 1
                ? "produto selecionado"
                : "produtos selecionados"}
            </span>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={clearSelection}
              className="border-violet-300 text-violet-700 hover:bg-violet-100"
            >
              <X className="w-4 h-4 mr-1" />
              Limpar seleção
            </Button>
            <Button
              size="sm"
              onClick={handleBulkDeleteClick}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              <Trash2 className="w-4 h-4 mr-1" />
              Eliminar {selectedIds.size} selecionado(s)
            </Button>
          </div>
        </div>
      )}

      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input
          placeholder="Pesquisar produtos por nome ou categoria..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10 border-0 shadow-sm bg-white focus-visible:ring-violet-500"
        />
      </div>

      <Card className="border-0 shadow-lg overflow-hidden">
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-gray-50">
              <TableRow>
                {/* ── Checkbox "selecionar todos" (NOVO) ── */}
                {role === "ADMINISTRADOR" && (
                  <TableHead className="w-12">
                    <Checkbox
                      checked={allOnPageSelected}
                      onCheckedChange={() => toggleSelectAll(currentPageIds)}
                      aria-label="Selecionar todos os produtos da página"
                    />
                  </TableHead>
                )}
                <TableHead className="text-xs font-semibold text-gray-600 w-16">
                  Nº
                </TableHead>
                <TableHead className="text-xs font-semibold text-gray-600">
                  Nome
                </TableHead>
                <TableHead className="text-xs font-semibold text-gray-600">
                  Categoria
                </TableHead>
                <TableHead className="text-xs font-semibold text-gray-600">
                  Compra
                </TableHead>
                <TableHead className="text-xs font-semibold text-gray-600">
                  Venda
                </TableHead>
                <TableHead className="text-xs font-semibold text-gray-600">
                  Quantidade
                </TableHead>
                <TableHead className="text-xs font-semibold text-gray-600">
                  Expiração
                </TableHead>
                <TableHead className="text-xs font-semibold text-gray-600">
                  Criação
                </TableHead>
                {role === "ADMINISTRADOR" && (
                  <TableHead className="text-xs font-semibold text-gray-600 text-right">
                    Ações
                  </TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {currentPageProducts.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={role === "ADMINISTRADOR" ? 9 : 7}
                    className="text-center py-12"
                  >
                    <div className="flex flex-col items-center text-gray-500">
                      <p className="text-sm">Nenhum produto encontrado</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                currentPageProducts.map((p: Product, index: number) => {
                  const isSelected = selectedIds.has(p.id_product);
                  const purchasePrice = Number.parseFloat(p.preco_compra ?? "0");
                  const salePrice = Number.parseFloat(p.price ?? "0");
                  const quantity = Number.parseInt(p.quantity ?? "0", 10);

                  return (
                    <TableRow
                      key={p.id_product}
                      className={`transition-colors group ${isSelected
                        ? "bg-violet-50 hover:bg-violet-100"
                        : "hover:bg-gray-50"
                        }`}
                    >
                      {/* ── Checkbox individual (NOVO) ── */}
                      {role === "ADMINISTRADOR" && (
                        <TableCell>
                          <Checkbox
                            checked={isSelected}
                            onCheckedChange={() => toggleSelect(p.id_product)}
                            aria-label={`Selecionar ${p.name_product}`}
                          />
                        </TableCell>
                      )}
                      <TableCell className="font-medium text-gray-500">
                        {(currentPage - 1) * itemsPerPage + index + 1}
                      </TableCell>
                      <TableCell>
                        <span className="font-medium">{p.name_product}</span>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="bg-gray-50">
                          {p.category}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-medium">
                        {purchasePrice.toLocaleString("pt-PT", {
                          style: "currency",
                          currency: "AOA",
                        })}
                      </TableCell>
                      <TableCell className="font-medium">
                        {salePrice.toLocaleString("pt-PT", {
                          style: "currency",
                          currency: "AOA",
                        })}
                      </TableCell>
                      <TableCell>
                        {quantity === 0 ? (
                          <Badge className="bg-red-100 text-red-700 border-0 hover:bg-red-100">
                            Esgotado
                          </Badge>
                        ) : quantity < 10 ? (
                          <Badge className="bg-yellow-100 text-yellow-700 border-0 hover:bg-yellow-100">
                            {p.quantity ?? 0} un.
                          </Badge>
                        ) : (
                          <span className="font-medium">{p.quantity ?? 0}</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {isDateExpired(p.date_validate) ? (
                          <div className="flex items-center gap-1 text-sm text-red-500">
                            <Calendar className="w-3 h-3" />
                            {formatDateBR(p.date_validate)} (Expirado)
                          </div>
                        ) : (
                          <div className="flex items-center gap-1 text-sm text-gray-600">
                            <Calendar className="w-3 h-3" />
                            {formatDateBR(p.date_validate)}
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-sm text-gray-500">
                          <Clock className="w-3 h-3" />
                          {formatDateBR(p.created_at)}
                        </div>
                      </TableCell>
                      {role === "ADMINISTRADOR" && (
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
                            <Button
                              onClick={() => handleViewDetails(p)}
                              title={`Ver detalhes de ${p.name_product}`}
                              className="h-8 w-8 bg-transparent hover:bg-violet-100 shadow-none p-0"
                            >
                              <Eye className="w-4 h-4 text-violet-600" />
                            </Button>
                            <Button
                              onClick={() => handleEdit(p)}
                              title={`Editar ${p.name_product}`}
                              className="h-8 w-8 bg-transparent hover:bg-yellow-100 shadow-none p-0"
                            >
                              <PencilIcon className="w-4 h-4 text-yellow-600" />
                            </Button>
                            <Button
                              onClick={() => handleRestockClick(p)}
                              title={`Devolver ${p.name_product} ao estoque`}
                              className="h-8 w-8 bg-transparent hover:bg-green-100 shadow-none p-0"
                            >
                              <RotateCcw className="w-4 h-4 text-green-600" />
                            </Button>

                            <Button
                              onClick={() => handleDeleteClick(p)}
                              title={`Eliminar ${p.name_product}`}
                              className="h-8 w-8 bg-transparent hover:bg-red-100 shadow-none p-0"
                            >
                              <Trash2 className="w-4 h-4 text-red-600" />
                            </Button>
                          </div>
                        </TableCell>
                      )}
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
        <CardFooter className="border-t bg-gray-50 px-6 py-3">
          <Pagination
            currentPage={currentPage}
            totalPages={Math.ceil(visibleProducts.length / itemsPerPage)}
            onPageChange={setCurrentPage}
          />
        </CardFooter>
      </Card>

      {isModalProductOpen && (
        <ModalCreateProductEKO
          open
          onClose={() => setIsModalProductOpen(false)}
        />
      )}

      <VisualizarProdutosModal
        open={printModalOpen}
        onClose={() => setPrintModalOpen(false)}
        produtos={visibleProducts}
        onPrintComplete={() => toast.success("Lista impressa com sucesso!")}
      />

      <DetalhesProdutoModal
        open={isDetailsModalOpen}
        onClose={() => {
          setIsDetailsModalOpen(false);
          setSelectedProduct(null);
        }}
        produto={selectedProduct}
      />

      {/* ── Modal: eliminação individual ──────────────────── */}
      <AlertDialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <div className="flex items-center justify-center mb-4">
              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
            </div>
            <AlertDialogTitle className="text-xl text-center">
              Eliminar Produto
            </AlertDialogTitle>
            <AlertDialogDescription className="text-center">
              Tem certeza que deseja eliminar o produto{" "}
              <strong className="text-red-600">
                {productToDelete?.name_product}
              </strong>
              ?
              <br />
              <span className="text-xs text-gray-500 mt-2 block">
                Esta ação não pode ser desfeita e o produto será removido
                permanentemente da loja.
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex flex-col sm:flex-row gap-2 mt-4">
            <AlertDialogCancel className="flex-1" disabled={isDeleting}>
              Cancelar
            </AlertDialogCancel>
            <Button
              onClick={handleConfirmDelete}
              disabled={isDeleting}
              className="flex-1 bg-red-600 hover:bg-red-700 text-white"
            >
              {isDeleting ? (
                <>
                  <LoaderCircle className="w-4 h-4 mr-2 animate-spin" />
                  A eliminar...
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4 mr-2" />
                  Sim, eliminar
                </>
              )}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* ── Modal: eliminação em lote (NOVO) ──────────────── */}
      <AlertDialog
        open={isBulkDeleteModalOpen}
        onOpenChange={setIsBulkDeleteModalOpen}
      >
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <div className="flex items-center justify-center mb-4">
              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
            </div>
            <AlertDialogTitle className="text-xl text-center">
              Eliminar {selectedIds.size} produto(s)
            </AlertDialogTitle>
            <AlertDialogDescription className="text-center">
              Tem certeza que deseja eliminar{" "}
              <strong className="text-red-600">
                {selectedIds.size} produto(s)
              </strong>{" "}
              selecionado(s)?
              <br />
              <span className="text-xs text-gray-500 mt-2 block">
                Esta ação não pode ser desfeita. Todos os produtos selecionados
                serão removidos permanentemente.
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>

          {/* Lista dos produtos a eliminar (máx 5 visíveis) */}
          <div className="max-h-40 overflow-y-auto rounded-lg border bg-gray-50 p-3 my-2">
            <p className="text-xs font-medium text-gray-500 mb-2">
              Produtos a eliminar:
            </p>
            <ul className="space-y-1">
              {Array.from(selectedIds)
                .slice(0, 10)
                .map((id) => {
                  const product = getAllProducts?.find(
                    (p: any) => p.id_product === id,
                  );
                  if (!product) return null;
                  return (
                    <li
                      key={id}
                      className="text-xs text-gray-700 flex items-center gap-2"
                    >
                      <Trash2 className="w-3 h-3 text-red-500 flex-shrink-0" />
                      <span className="truncate">
                        {product.name_product}
                      </span>
                    </li>
                  );
                })}
              {selectedIds.size > 10 && (
                <li className="text-xs text-gray-500 italic">
                  + {selectedIds.size - 10} outro(s)...
                </li>
              )}
            </ul>
          </div>

          <AlertDialogFooter className="flex flex-col sm:flex-row gap-2 mt-4">
            <AlertDialogCancel className="flex-1" disabled={isBulkDeleting}>
              Cancelar
            </AlertDialogCancel>
            <Button
              onClick={handleConfirmBulkDelete}
              disabled={isBulkDeleting}
              className="flex-1 bg-red-600 hover:bg-red-700 text-white"
            >
              {isBulkDeleting ? (
                <>
                  <LoaderCircle className="w-4 h-4 mr-2 animate-spin" />
                  A eliminar...
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4 mr-2" />
                  Sim, eliminar {selectedIds.size}
                </>
              )}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* ── Modal: devolver ao estoque (NOVO) ─────────────── */}
      <DevolverEstoqueModal
        open={isRestockModalOpen}
        onClose={closeRestockModal}
        produto={productToRestock}
        quantity={restockQuantity}
        setQuantity={setRestockQuantity}
        reason={restockReason}
        setReason={setRestockReason}
        onConfirm={handleConfirmRestock}
        isPending={isRestocking}
        productExistsInEstoque={productExistsInEstoque}
      />

      {/* ── Modal de edição ─────────────────────────────────── */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="sm:max-w-[600px] p-0 overflow-hidden max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="bg-gradient-to-r from-yellow-500 to-orange-500 px-6 py-5 sticky top-0 z-10">
            <DialogHeader className="p-0">
              <DialogTitle className="flex items-center gap-2 text-white text-xl">
                <PencilIcon className="w-5 h-5" />
                Editar Produto da Loja
              </DialogTitle>
              <DialogDescription className="text-white/80 text-sm mt-1">
                Atualize os dados do produto na loja
              </DialogDescription>
            </DialogHeader>
          </div>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="px-6 py-5 space-y-4"
          >
            <input type="hidden" {...register("id_product")} />

            {/* Grid principal */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Nome */}
              <div className="space-y-2 sm:col-span-2">
                <Label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                  <Package className="w-4 h-4 text-violet-500" />
                  Nome do Produto
                </Label>
                <Input
                  {...register("name")}
                  placeholder="Ex: Arroz Integral 1kg"
                  className={`h-11 ${errors.name ? "border-red-500" : ""}`}
                />
                {errors.name && (
                  <p className="text-red-500 text-xs flex items-center gap-1">
                    <X className="w-3 h-3" />
                    {errors.name.message}
                  </p>
                )}
              </div>

              {/* Categoria */}
              <div className="space-y-2 sm:col-span-2">
                <Label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                  <Package className="w-4 h-4 text-blue-500" />
                  Categoria
                </Label>
                <Controller
                  control={control}
                  name="categoriaId"
                  render={({ field }) => (
                    <CategoriaSelect
                      value={field.value}
                      onChange={(id, nome) => {
                        field.onChange(id);
                        setValue("category", nome);
                      }}
                      className={`h-11 ${errors.categoriaId ? "border-red-500" : ""}`}
                      placeholder="Selecione a categoria"
                    />
                  )}
                />
                {errors.categoriaId && (
                  <p className="text-red-500 text-xs flex items-center gap-1">
                    <X className="w-3 h-3" />
                    {errors.categoriaId.message}
                  </p>
                )}
              </div>

              {/* Preço de Compra */}
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-orange-500" />
                  Preço de Compra (Kz)
                </Label>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="0,00"
                  {...register("preco_compra")}
                  className={`h-11 ${errors.preco_compra ? "border-red-500" : ""}`}
                />
                {errors.preco_compra && (
                  <p className="text-red-500 text-xs flex items-center gap-1">
                    <X className="w-3 h-3" />
                    {errors.preco_compra.message}
                  </p>
                )}
              </div>

              {/* Preço de Venda */}
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-green-500" />
                  Preço de Venda (Kz)
                </Label>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="0,00"
                  {...register("price")}
                  className={`h-11 ${errors.price ? "border-red-500" : ""}`}
                />
                {errors.price && (
                  <p className="text-red-500 text-xs flex items-center gap-1">
                    <X className="w-3 h-3" />
                    {errors.price.message}
                  </p>
                )}
              </div>

              {/* Quantidade */}
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                  <Package className="w-4 h-4 text-blue-500" />
                  Quantidade
                </Label>
                <Input
                  type="number"
                  step="1"
                  placeholder="0"
                  {...register("quantity")}
                  className={`h-11 ${errors.quantity ? "border-red-500" : ""}`}
                />
                {errors.quantity && (
                  <p className="text-red-500 text-xs flex items-center gap-1">
                    <X className="w-3 h-3" />
                    {errors.quantity.message}
                  </p>
                )}
              </div>

              {/* Data de Validade */}
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-orange-500" />
                  Data de Validade
                </Label>
                <Input
                  type="date"
                  {...register("date_validate")}
                  className={`h-11 ${errors.date_validate ? "border-red-500" : ""}`}
                />
                {errors.date_validate && (
                  <p className="text-red-500 text-xs flex items-center gap-1">
                    <X className="w-3 h-3" />
                    {errors.date_validate.message}
                  </p>
                )}
              </div>
            </div>

            {/* Aviso */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-xs text-blue-700 flex items-center gap-2">
                <AlertTriangle className="w-3 h-3 flex-shrink-0" />
                <span>
                  <strong>Atenção:</strong> Certifique-se que a data de validade
                  está correta. Alterações no preço de compra afetam o cálculo de
                  lucro.
                </span>
              </p>
            </div>

            {/* Footer */}
            <DialogFooter className="mt-6 gap-3 flex-col-reverse sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsEditModalOpen(false)}
                disabled={handleSaveEdit.isPending}
                className="w-full sm:w-auto border-gray-300 hover:bg-gray-50"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={handleSaveEdit.isPending}
                className="w-full sm:w-auto bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white shadow-md hover:shadow-lg transition-all duration-200"
              >
                {handleSaveEdit.isPending ? (
                  <>
                    <LoaderCircle className="w-4 h-4 mr-2 animate-spin" />
                    Salvando...
                  </>
                ) : (
                  <>
                    <PencilIcon className="w-4 h-4 mr-2" />
                    Salvar Alterações
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};