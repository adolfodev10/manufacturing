import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { clientRoutes } from "@/modules/services/api/clients";
import { dividaRoutes } from "@/modules/services/api/dividas";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  EyeIcon,
  PencilIcon,
  Trash2Icon,
  X,
  User,
  Phone,
  Calendar,
  Search,
  Users,
  UserPlus,
  LoaderCircle,
  CheckCircle2,
  XCircle,
  Receipt,
  PanelTopInactiveIcon,
  Package,
  Check,
  Printer,
  CheckCircle,
  AlertCircle,
  Clock,
  Eye,
  FileText,
  BadgeInfo,
  Grid,
  List,
  Hash,
  Plus,
  MinusCircle,
  PlusCircle,
  ShoppingBag,
  Archive,
  Download,
  IdCard,
} from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { productRoutes } from "@/modules/services/api/product";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { format } from "date-fns";
import { pt } from "date-fns/locale";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import QRCode from "qrcode";
import { useAuthStore } from "@/modules/services/store/auth-store";

interface Client {
  id_client: string;
  name: string;
  telefone: string;
  nif?: string;
  dividas?: string[];
}

interface ClientForm {
  name: string;
  telefone?: string;
  nif?: string;
}

interface Divida {
  id_divida: string;
  price: string;
  date: string;
  approval: "PAGAS" | "NAO_PAGAS";
  client_id: string;
  product_id?: string;
  product_name?: string;
  quantity?: number;
  products?: {
    id_product: string;
    name_product: string;
    logo: null;
    created_at: string;
    updated_at: string;
    date_validate: string;
    price: string;
    quantity: string;
    methodPayment: "CACHE" | "TPA" | "MISTO";
    totalLucro: null;
    estado: "NAO_VENDIDO" | "VENDIDO";
    category: string;
  };
}

interface CartItem {
  product: {
    id_product: string;
    name_product: string;
    logo: null;
    created_at: string;
    updated_at: string;
    date_validate: string;
    price: string;
    quantity: string;
    methodPayment: "CACHE" | "TPA" | "MISTO";
    totalLucro: null;
    estado: "NAO_VENDIDO" | "VENDIDO";
    category: string;
  };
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

interface FaturaData {
  id?: string;
  numero: string;
  dataEmissao: Date;
  cliente: {
    nome: string;
    nif?: string;
    endereco?: string;
    telefone?: string;
    email?: string;
  };
  empresa: {
    nome: string;
    nif: string;
    endereco: string;
    telefone: string;
  };
  itens: FaturaItem[];
  totais: {
    semImpostos: number;
    impostos: number;
    descontos: number;
    totalPagar: number;
  };
  formaPagamento: string;
  operador: string;
  hashFiscal?: string;
  qrCodeData?: string;
  status?: "EMITIDA" | "CANCELADA" | "PAGA";
  statusAGT?: "PENDENTE" | "ENVIADO" | "ERRO";
}

const formatCurrency = (value: number): string => {
  return value.toLocaleString("pt-PT", {
    style: "currency",
    currency: "AOA",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

const formatDate = (date: Date): string => {
  return format(new Date(date), "dd/MM/yyyy - HH:mm", { locale: pt });
};

const EMPRESA_INFO = {
  nome: "EKO - COMÉRCIO GERAL (SU), LDA",
  nif: "5003862524",
  endereco: "Rua Bairro Tala Hady, Nº A, Município do Cazenga - LUANDA, ANGOLA",
  telefone: "+244 923 456 789",
  email: "eko.comercial@eko.ao",
  regimeIVA: "Regime Normal",
  codigoEstabelecimento: "001",
};

const VisualizarFaturaDivida = ({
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

  useEffect(() => {
    const generateQRCode = async () => {
      if (!faturaData) return;
      try {
        const qrString = `${faturaData.empresa.nif}*${faturaData.cliente.nif || "999999999"}*${faturaData.numero}*${format(faturaData.dataEmissao, "yyyy-MM-dd HH:mm:ss")}*${faturaData.hashFiscal || ""}*${Math.round(faturaData.totais.totalPagar * 100).toString()}*`;
        const url = await QRCode.toDataURL(qrString, { width: 200, margin: 2 });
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
      const canvas = await html2canvas(faturaRef.current, { scale: 4, backgroundColor: "#ffffff", logging: false });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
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
      pdf.save(`Fatura_Divida_${faturaData.numero}.pdf`);
      toast.success("PDF gerado com sucesso!");
    } catch {
      toast.error("Erro ao gerar PDF!");
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const generatePrintContent = () => {
    const qrCodeHtml = qrCodeUrl
      ? `<div style="text-align:center; margin-top:20px; padding:10px; border:1px dashed #000;">
          <p style="font-size:9px; margin-bottom:5px;">QR Code Fiscal - AGT</p>
          <img src="${qrCodeUrl}" style="width:100px; height:100px; display:block; margin:0 auto;" alt="QR Code Fiscal" />
        </div>`
      : "";

    return `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Fatura Dívida - ${faturaData.numero}</title>
      <style>
        *{margin:0;padding:0;box-sizing:border-box}body{font-family:'Courier New',monospace;font-size:10px;padding:15px;background:white}
        .fatura{max-width:210mm;margin:0 auto}.text-center{text-align:center}.text-right{text-align:right}
        .header{text-align:center;margin-bottom:20px}.header-nome{font-size:14px;font-weight:bold}
        .header-endereco{font-size:9px}.info-row{display:flex;justify-content:space-between;margin-bottom:15px}
        .info-box{border:1px solid #000;padding:6px 10px;width:48%}
        table{width:100%;border-collapse:collapse;margin:10px 0}th,td{border:1px solid #000;padding:6px 4px;vertical-align:top}
        th{background:#f5f5f5;font-weight:bold}.totals{margin-top:15px;text-align:right}
        .totals-box{border:1px solid #000;padding:10px;display:inline-block;width:100%}
        .totals-row{display:flex;justify-content:space-between;margin-bottom:5px}
        .totals-final{border-top:1px solid #000;margin-top:8px;padding-top:8px;font-weight:bold}
        .footer{text-align:center;margin-top:20px;font-size:8px;border-top:1px dashed #000;padding-top:10px}
        .divida-badge{background:#ff6b6b;color:white;padding:4px 8px;border-radius:4px;font-size:10px;font-weight:bold;display:inline-block;margin-bottom:10px}
        @media print{body{padding:0;margin:0}}
      </style></head><body><div class="fatura">
        <div class="header"><div class="header-nome">${faturaData.empresa.nome}</div>
        <div class="header-endereco">${faturaData.empresa.endereco}</div>
        <div class="header-endereco">Contacto: ${faturaData.empresa.telefone}</div>
        <div class="header-endereco">NIF: ${faturaData.empresa.nif}</div></div>
        <div style="text-align:center;margin:10px 0;"><span class="divida-badge">DÍVIDA - PENDENTE</span></div>
        <div class="info-row"><div class="info-box"><strong>Factura nº</strong> ${faturaData.numero}</div>
        <div class="info-box"><strong>Data de emissão:</strong> ${formatDate(faturaData.dataEmissao)}</div></div>
        <div style="margin-bottom:10px;font-size:9px;"><strong>Cliente:</strong> ${faturaData.cliente.nome} | <strong>NIF:</strong> ${faturaData.cliente.nif || "999999999"}</div>
        <table><thead><tr><th>Código</th><th>Descrição</th><th class="text-center">Qt</th>
        <th class="text-right">Preço Unit</th><th class="text-right">Valor</th><th class="text-right">IVA</th><th class="text-right">Total</th></tr></thead>
        <tbody>${faturaData.itens.map((item) => `<tr><td>${item.codigo || "-"}</td><td>${item.descricao}</td>
        <td class="text-center">${item.quantidade}</td><td class="text-right">${formatCurrency(item.precoUnitario)}</td>
        <td class="text-right">${formatCurrency(item.valor)}</td><td class="text-right">${formatCurrency(item.imposto)}</td>
        <td class="text-right">${formatCurrency(item.total)}</td></tr>`).join("")}</tbody></table>
        <div class="totals"><div class="totals-box"><div class="totals-row"><span>Subtotal</span><span>${formatCurrency(faturaData.totais.semImpostos)}</span></div>
        <div class="totals-row"><span>IVA (14%)</span><span>${formatCurrency(faturaData.totais.impostos)}</span></div>
        <div class="totals-row totals-final"><span>TOTAL</span><span>${formatCurrency(faturaData.totais.totalPagar)}</span></div></div></div>
        <div style="margin-top:10px;font-size:9px;"><div>Forma de Pagamento: ${faturaData.formaPagamento}</div><div>Operador: ${faturaData.operador}</div></div>
        ${qrCodeHtml}
        <div class="footer"><div>Documento processado por computador</div><div>Dívida registrada - Aguardando pagamento</div></div>
      </div></body></html>`;
  };

  const handlePrint = async () => {
    setIsPrinting(true);
    try {
      const printContent = generatePrintContent();
      const iframe = document.createElement("iframe");
      iframe.style.cssText = "position:absolute;width:0;height:0;border:none;";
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
          onPrintComplete?.();
          toast.success("Fatura enviada para impressão!");
        }, 1000);
      }
    } catch {
      toast.error("Erro ao imprimir fatura!");
      setIsPrinting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-0 bg-gray-100">
        <div className="sticky top-0 z-10 bg-white border-b px-6 py-4 flex justify-between items-center shadow-sm">
          <DialogHeader className="p-0">
            <DialogTitle className="flex items-center gap-2 text-xl">
              <FileText className="w-5 h-5 text-violet-600" />
              Fatura Dívida - {faturaData.numero}
            </DialogTitle>
            <DialogDescription>Documento fiscal de dívida</DialogDescription>
          </DialogHeader>
          <div className="flex gap-2">
            <Button onClick={generatePDF} disabled={isGeneratingPDF} className="bg-green-600 hover:bg-green-700">
              {isGeneratingPDF ? <LoaderCircle className="w-4 h-4 mr-2 animate-spin" /> : <Download className="w-4 h-4 mr-2" />}
              PDF
            </Button>
            <Button onClick={handlePrint} disabled={isPrinting} className="bg-violet-600 hover:bg-violet-700">
              {isPrinting ? <LoaderCircle className="w-4 h-4 mr-2 animate-spin" /> : <Printer className="w-4 h-4 mr-2" />}
              Imprimir
            </Button>
            <Button variant="outline" onClick={onClose}><X className="w-4 h-4 mr-2" />Fechar</Button>
          </div>
        </div>

        <div ref={faturaRef} className="p-8 bg-white m-6 shadow-lg rounded-lg" style={{ fontFamily: "'Courier New', monospace", fontSize: "11px" }}>
          <div className="text-center mb-5">
            <div className="font-bold text-base">{faturaData.empresa.nome}</div>
            <div className="text-xs">{faturaData.empresa.endereco}</div>
            <div className="text-xs">Contacto: {faturaData.empresa.telefone}</div>
            <div className="text-xs">NIF: {faturaData.empresa.nif}</div>
          </div>

          <div className="text-center my-3">
            <Badge className="bg-red-500 text-white px-4 py-1">DÍVIDA - PENDENTE</Badge>
          </div>

          <div className="flex gap-3 mb-4">
            <div className="border border-black p-2 flex-1"><span className="font-bold">Factura nº</span> {faturaData.numero}</div>
            <div className="border border-black p-2 flex-1"><span className="font-bold">Data de emissão:</span> {formatDate(faturaData.dataEmissao)}</div>
          </div>

          <div className="text-xs mb-4"><strong>Cliente:</strong> {faturaData.cliente.nome} | <strong>NIF:</strong> {faturaData.cliente.nif || "999999999"}</div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-black text-xs">
              <thead><tr className="bg-gray-100">
                <th className="border border-black p-1 text-left">Código</th>
                <th className="border border-black p-1 text-left">Descrição</th>
                <th className="border border-black p-1 text-center">Qt</th>
                <th className="border border-black p-1 text-right">Preço Unit</th>
                <th className="border border-black p-1 text-right">Valor</th>
                <th className="border border-black p-1 text-right">IVA</th>
                <th className="border border-black p-1 text-right">Total</th>
              </tr></thead>
              <tbody>
                {faturaData.itens.map((item, idx) => (
                  <tr key={idx}>
                    <td className="border border-black p-1">{item.codigo || "-"}</td>
                    <td className="border border-black p-1">{item.descricao}</td>
                    <td className="border border-black p-1 text-center">{item.quantidade}</td>
                    <td className="border border-black p-1 text-right">{formatCurrency(item.precoUnitario)}</td>
                    <td className="border border-black p-1 text-right">{formatCurrency(item.valor)}</td>
                    <td className="border border-black p-1 text-right">{formatCurrency(item.imposto)}</td>
                    <td className="border border-black p-1 text-right font-medium">{formatCurrency(item.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-5">
            <div className="font-bold text-xs mb-1">Totais do documento</div>
            <div className="border border-black p-3">
              <div className="flex justify-between text-xs"><span>Totais sem impostos</span><span>{formatCurrency(faturaData.totais.semImpostos)}</span></div>
              <div className="flex justify-between text-xs mt-1"><span>Valor de impostos</span><span>{formatCurrency(faturaData.totais.impostos)}</span></div>
              <div className="flex justify-between font-bold text-sm mt-2 pt-2 border-t border-black">
                <span>Valor total a pagar</span>
                <span className="text-violet-700">{formatCurrency(faturaData.totais.totalPagar)}</span>
              </div>
            </div>
          </div>

          <div className="mt-3 text-xs">
            <div>Forma de Pagamento: {faturaData.formaPagamento}</div>
            <div>Operador: {faturaData.operador}</div>
          </div>

          {qrCodeUrl && (
            <div className="flex flex-col items-center mt-6 border rounded-lg p-4 bg-gray-50">
              <p className="text-xs text-gray-500 mb-2 font-medium">QR Code Fiscal - AGT</p>
              <img src={qrCodeUrl} alt="QR Code Fiscal" className="w-36 h-36" />
            </div>
          )}

          <div className="mt-5 pt-3 border-t border-dashed text-center text-xs text-gray-600">
            <div>Documento processado por computador</div>
            <div className="mt-1 text-red-600 font-semibold">Dívida registrada - Aguardando pagamento</div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export const Clientes = () => {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  /* ─────────── Permissões baseadas no role ─────────── */
  const role = user?.role?.toUpperCase();
  const isAdmin = role === "ADMINISTRADOR";
  const isManager = role === "GERENTE";
  const isOperator = role === "OPERADOR";

  // Pode editar/eliminar clientes e dívidas (admin + gerente)
  const canManageClients = isAdmin || isManager;
  // Pode criar clientes e dívidas (todos)
  const canCreate = isAdmin || isManager || isOperator;
  // Pode ver a lista completa (todos)
  const canView = isAdmin || isManager || isOperator;
  // Pode imprimir lista completa (só admin/gerente)
  const canPrint = isAdmin || isManager;

  /* ─────────── Estados ─────────── */
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAddDividaModal, setIsAddDividaModal] = useState(false);
  const [isModalDividaOpen, setIsModalDividaOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [clientDividas, setClientDividas] = useState<Divida[]>([]);
  const [isLoadingDividas, setIsLoadingDividas] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState<"card" | "table">("card");
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [clientToEdit, setClientToEdit] = useState<Client | null>(null);
  const [clientToDelete, setClientToDelete] = useState<string | null>(null);
  const [selectedDivida, setSelectedDivida] = useState<Divida | null>(null);
  const [currentFaturaData, setCurrentFaturaData] = useState<FaturaData | null>(null);
  const [visualizerOpen, setVisualizerOpen] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [productQuantity, setProductQuantity] = useState<number>(1);
  const [searchProductTerm] = useState("");
  const [clientForDivida, setClientForDivida] = useState<Client | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
    setValue,
  } = useForm<ClientForm>();

  /* ─────────── Queries ─────────── */
  const { data: localClients = [], isLoading } = useQuery<Client[]>({
    queryKey: ["localClients"],
    queryFn: async () => {
      const response = await clientRoutes.getAll();
      return response;
    },
    refetchInterval: 3000,
  });

  const { data: localDividas = [] } = useQuery({
    queryKey: ["localDividas"],
    queryFn: async () => {
      const response = await dividaRoutes.getAll();
      return response.dividas;
    },
    refetchInterval: 3000,
  });

  const { data: localProducts = [] } = useQuery({
    queryKey: ["localProducts"],
    queryFn: async () => {
      const response = await productRoutes.getAll();
      return response;
    },
    refetchInterval: 3000,
  });

  const filteredClients = localClients?.filter(
    (client: Client) =>
      client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.telefone?.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const comDividas = localClients.filter((c: Client) =>
    localDividas?.some((d: Divida) => d.client_id === c.id_client && d.approval === "NAO_PAGAS"),
  );

  /* ─────────── Carrinho ─────────── */
  const addToCart = () => {
    if (!selectedProduct) {
      toast.error("Selecione um produto!");
      return;
    }
    if (productQuantity < 1) {
      toast.error("A quantidade deve ser pelo menos 1!");
      return;
    }
    if (productQuantity > Number(selectedProduct.quantity)) {
      toast.error(`Estoque insuficiente! Disponível: ${selectedProduct.quantity}`);
      return;
    }

    const existingItem = cartItems.find(
      (item) => item.product.id_product === selectedProduct.id_product
    );

    if (existingItem) {
      const newQuantity = existingItem.quantity + productQuantity;
      if (newQuantity > Number(selectedProduct.quantity)) {
        toast.error(`Estoque insuficiente! Disponível: ${selectedProduct.quantity}`);
        return;
      }
      setCartItems(
        cartItems.map((item) =>
          item.product.id_product === selectedProduct.id_product
            ? { ...item, quantity: newQuantity }
            : item
        )
      );
    } else {
      setCartItems([...cartItems, { product: selectedProduct, quantity: productQuantity }]);
    }

    toast.success(`${selectedProduct.name_product} adicionado ao carrinho!`);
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
          : item
      )
    );
  };

  const clearCart = () => {
    setCartItems([]);
    setSelectedProduct(null);
    setProductQuantity(1);
  };

  /* ─────────── Fatura ─────────── */
  const getNextInvoiceNumber = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth() + 1;
    const key = `invoice-counter-divida-${year}-${month}`;
    const current = parseInt(localStorage.getItem(key) || "0", 10);
    const next = current + 1;
    localStorage.setItem(key, next.toString());
    const monthFormatted = month.toString().padStart(2, "0");
    return `DIV${year}/${monthFormatted}${next.toString().padStart(5, "0")}`;
  };

  const generateFaturaData = (cliente: Client): FaturaData => {
    const invoiceNumber = getNextInvoiceNumber();

    const itens: FaturaItem[] = cartItems.map((item) => {
      const precoUnitario = parseFloat(item.product.price || "0");
      const valor = precoUnitario * item.quantity;
      const imposto = valor * 0.14;
      return {
        codigo: item.product.id_product?.substring(0, 10) || "-",
        descricao: item.product.name_product || "Produto sem descrição",
        quantidade: item.quantity,
        precoUnitario,
        desconto: 0,
        valor,
        imposto,
        total: valor + imposto,
        taxaIVA: 14,
      };
    });

    const semImpostos = itens.reduce((sum, item) => sum + item.valor, 0);
    const impostos = itens.reduce((sum, item) => sum + item.imposto, 0);

    return {
      id: Date.now().toString(),
      numero: `FR-DIV ${invoiceNumber}`,
      dataEmissao: new Date(),
      cliente: {
        nome: cliente.name,
        nif: cliente.nif || "999999999",
        endereco: "Não informado",
        telefone: cliente.telefone || "Não informado",
      },
      empresa: EMPRESA_INFO,
      itens,
      totais: {
        semImpostos,
        impostos,
        descontos: 0,
        totalPagar: semImpostos + impostos,
      },
      formaPagamento: "DÍVIDA",
      operador: user?.name || "Sistema",
      status: "EMITIDA",
    };
  };

  const handleFinalizeDivida = async () => {
    if (!clientForDivida) {
      toast.error("Selecione um cliente!");
      return;
    }
    if (cartItems.length === 0) {
      toast.error("Adicione pelo menos um produto ao carrinho!");
      return;
    }

    try {
      const faturaData = generateFaturaData(clientForDivida);
      setCurrentFaturaData(faturaData);

      for (const item of cartItems) {
        const dividaPayload = {
          id_divida: crypto.randomUUID(),
          client_id: clientForDivida.id_client,
          product_id: item.product.id_product,
          price: (parseFloat(item.product.price || "0") * item.quantity * 1.14).toString(),
          date: new Date().toISOString(),
          approval: "NAO_PAGAS" as const,
          product_name: item.product.name_product,
          quantity: item.quantity,
        };
        await dividaRoutes.createDivida(dividaPayload as any);
      }

      toast.success("Dívida cadastrada com sucesso!");
      queryClient.invalidateQueries({ queryKey: ["dividas"] });
      queryClient.invalidateQueries({ queryKey: ["localClients"] });

      setVisualizerOpen(true);
      clearCart();
      setClientForDivida(null);
      setIsAddDividaModal(false);
    } catch (error: any) {
      toast.error(error?.response?.data?.error || "Erro ao cadastrar dívida");
    }
  };

  /* ─────────── Mutations ─────────── */
  const createMutation = useMutation({
    mutationFn: async (data: ClientForm) => {
      const clientPayload = {
        name: data.name,
        ...(data.telefone?.trim() && { telefone: data.telefone.trim() }),
      };
      return await clientRoutes.createClient(clientPayload as any);
    },
    onSuccess: () => {
      toast.success("Cliente cadastrado com sucesso!");
      queryClient.invalidateQueries({ queryKey: ["localClients"] });
      reset();
      setIsModalOpen(false);
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.error || "Erro ao cadastrar cliente");
    },
  });

  const editMutation = useMutation({
    mutationFn: async (data: { id: string; client: ClientForm }) => {
      const clientPayload = {
        name: data.client.name,
        ...(data.client.nif?.trim() && { nif: data.client.nif.trim() }),
        ...(data.client.telefone?.trim() && { telefone: data.client.telefone.trim() }),
      };
      return await clientRoutes.updateClient(data.id, clientPayload);
    },
    onSuccess: () => {
      toast.success("Cliente atualizado com sucesso!");
      queryClient.invalidateQueries({ queryKey: ["localClients"] });
      setIsEditModalOpen(false);
      setClientToEdit(null);
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.error || "Erro ao atualizar cliente");
    },
  });

  const onSubmit = async (data: ClientForm) => {
    if (isEditModalOpen && clientToEdit) {
      await editMutation.mutateAsync({ id: clientToEdit.id_client, client: data });
    } else {
      await createMutation.mutateAsync(data);
    }
  };

  /* ─────────── Impressão da lista completa ─────────── */
  const generatePrintContent = () => {
    return `<!DOCTYPE html>
    <html>
    <head>
    <meta charset="UTF-8">
    <title>EKO - Sistema de Manufaturação - ${new Date().toLocaleDateString()}</title>
     <style>
  *{ margin:0; }
     body{ width:100%; font-family: Courier, monospace; }
     h1{ text-align:center; position:relative; top:50px; }
     table { margin-top:80px; width:100%; border-collapse: collapse; padding:6px; text-align:center; font-size:14px; }
     th { background:gray; border-collapse: collapse; padding:6px; }
     </style>
     </head>
     <body>
        <h1>Lista de Clientes</h1>
        <table border="1">
        <tr>
        <th>Cód.</th>
        <th>Fornecedor</th>
        <th>Contacto</th>
        <th>NIF</th>
        </tr>
        <tr>
        ${localClients.map((f: Client) => (`
        <tbody>
        <td>${f.id_client}</td>
        <td>${f.name}</td>
        <td>${f.telefone}</td>
        <td>${f.nif}</td>
        </tbody>
        `))}
        </tr>
</table>
     </body>
     </html>
    `;
  };

  const handlePrint = async () => {
    if (!canPrint) {
      toast.error("Apenas administradores e gerentes podem imprimir a lista completa.");
      return;
    }
    setIsPrinting(true);
    try {
      const printContent = generatePrintContent();
      const iframe = document.createElement("iframe");
      iframe.style.cssText = "position:absolute;width:0;height:0;border:none;";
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
        }, 1000);
      }
    } catch {
      toast.error("Erro ao imprimir ficheiro!");
      setIsPrinting(false);
    }
  };

  /* ─────────── Ações com verificação de permissão ─────────── */
  const handleDelete = async (id: string) => {
    if (!canManageClients) {
      toast.error("Apenas administradores e gerentes podem eliminar clientes.");
      return;
    }
    try {
      await clientRoutes.deleteClient(id);
      toast.success("Cliente eliminado com sucesso!");
      queryClient.invalidateQueries();
      setClientToDelete(null);
    } catch {
      toast.error("Erro ao eliminar cliente!");
    }
  };

  const handleDeleteDivida = async (id: string) => {
    if (!canManageClients) {
      toast.error("Apenas administradores e gerentes podem eliminar dívidas.");
      return;
    }
    try {
      await dividaRoutes.delete(id);
      toast.success("Dívida eliminada com sucesso!");
      if (selectedClient) await loadClientDividas(selectedClient.id_client);
      queryClient.invalidateQueries({ queryKey: ["dividas"] });
      queryClient.invalidateQueries({ queryKey: ["localClients"] });
    } catch (error: any) {
      toast.error(error?.response?.data?.error || "Erro ao eliminar dívida");
    }
  };

  const handleToggleApproval = async (divida: Divida) => {
    // Operador pode marcar como pago (é o trabalho dele)
    try {
      const newApproval = divida.approval === "PAGAS" ? "NAO_PAGAS" : "PAGAS";
      const updatedDivida = await dividaRoutes.update(divida.id_divida, {
        ...divida,
        approval: newApproval,
      });
      setClientDividas((prev) =>
        prev.map((d) => (d.id_divida === divida.id_divida ? updatedDivida : d)),
      );
      toast.success(`Dívida marcada como ${newApproval === "PAGAS" ? "Paga" : "Não Paga"}`);
      queryClient.invalidateQueries({ queryKey: ["dividas"] });
      queryClient.invalidateQueries({ queryKey: ["localClients"] });
    } catch {
      toast.error("Erro ao atualizar estado da dívida");
    }
  };

  const handleEdit = (client: Client) => {
    if (!canManageClients) {
      toast.error("Apenas administradores e gerentes podem editar clientes.");
      return;
    }
    setClientToEdit(client);
    setValue("name", client.name);
    setValue("telefone", client.telefone || "");
    setValue("nif", client.nif || "");
    setIsEditModalOpen(true);
  };

  const handleViewDividaDetails = (divida: Divida) => setSelectedDivida(divida);

  const handlePrintDivida = (divida: Divida) => {
    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(`
        <html><head><title>Comprovante - ${divida.id_divida}</title>
        <style>body{font-family:Courier New, monospace;padding:20px}.header{text-align:center;margin-bottom:30px}.content{margin:20px 0}.footer{text-align:center;margin-top:30px;font-size:12px;color:#666}table{width:100%;border-collapse:collapse}td{padding:8px}</style></head>
        <body><div class="header"><h2>Comprovante de Dívida</h2><p>ID: ${divida.id_divida}</p></div>
        <div class="content"><table>
        <tr><td><strong>Cliente:</strong></td><td>${selectedClient?.name}</td></tr>
        <tr><td><strong>Produto:</strong></td><td>${divida.products?.name_product || "N/A"}</td></tr>
        <tr><td><strong>Quantidade:</strong></td><td>${divida.quantity || 1}</td></tr>
        <tr><td><strong>Valor:</strong></td><td>${new Intl.NumberFormat("pt-AO", { style: "currency", currency: "AOA" }).format(Number(divida.price) || 0)}</td></tr>
        <tr><td><strong>Data:</strong></td><td>${new Date(divida.date).toLocaleString("pt-PT")}</td></tr>
        <tr><td><strong>Status:</strong></td><td>${divida.approval}</td></tr>
        </table></div><div class="footer"><p>Documento emitido eletronicamente</p><p>${new Date().toLocaleString("pt-PT")}</p></div></body></html>
      `);
      printWindow.print();
      printWindow.close();
    }
  };

  const loadClientDividas = async (clientId: string) => {
    setIsLoadingDividas(true);
    try {
      const response = await dividaRoutes.getById(clientId);
      setClientDividas(Array.isArray(response) ? response : response.dividas || []);
    } catch (error) {
      setClientDividas([]);
      if ((error as any)?.response?.status !== 404) toast.info("Erro ao carregar dívidas");
    } finally {
      setIsLoadingDividas(false);
    }
  };

  const handleViewDividas = async (client: Client) => {
    setSelectedClient(client);
    await loadClientDividas(client.id_client);
    setIsModalDividaOpen(true);
  };

  const totalCartValue = cartItems.reduce((sum, item) => {
    return sum + parseFloat(item.product.price || "0") * item.quantity;
  }, 0);

  const totalCartWithIVA = totalCartValue * 1.14;

  const availableProducts = localProducts
    ?.filter((p: any) => Number(p.quantity) > 0)
    ?.filter((p: any) => new Date(p.date_validate as any) >= new Date())
    ?.filter((p: any) =>
      p?.name_product?.toLowerCase().includes(searchProductTerm?.toLowerCase())
    );

  const getStatusBadge = (approval: string) => {
    if (approval === "PAGAS") {
      return <Badge className="bg-green-100 text-green-700 border-0"><CheckCircle2 className="w-3 h-3 mr-1" />Pago</Badge>;
    }
    return <Badge className="bg-red-100 text-red-700 border-0"><XCircle className="w-3 h-3 mr-1" />Não Pago</Badge>;
  };

  const getInitials = (name: string) =>
    name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);

  /* ─────────── Guarda de acesso à página ─────────── */
  if (!canView) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-200px)]">
        <Card className="max-w-md w-full">
          <CardContent className="p-8 text-center">
            <div className="inline-flex p-4 bg-red-100 rounded-full mb-4">
              <XCircle className="w-12 h-12 text-red-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Acesso Restrito</h3>
            <p className="text-sm text-gray-500 mb-4">
              Você não tem permissão para acessar esta página.
            </p>
            <Button variant="outline" onClick={() => window.history.back()}>Voltar</Button>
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
            Clientes
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Gerencie seus clientes e suas dívidas
            {isOperator && (
              <span className="ml-2 text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded">
                Modo Operador — apenas criar e ver
              </span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center bg-white rounded-lg border border-gray-200 p-1 shadow-sm">
            <Button
              variant={viewMode === "card" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("card")}
              className={`h-8 px-3 ${viewMode === "card" ? "bg-violet-600 text-white hover:bg-violet-700" : "hover:bg-gray-100 text-gray-600"}`}
            >
              <Grid className="w-4 h-4 mr-1" />Grelha
            </Button>
            <Button
              variant={viewMode === "table" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("table")}
              className={`h-8 px-3 ${viewMode === "table" ? "bg-violet-600 text-white hover:bg-violet-700" : "hover:bg-gray-100 text-gray-600"}`}
            >
              <List className="w-4 h-4 mr-1" />Tabela
            </Button>
          </div>

          {canCreate && (
            <Button
              onClick={() => { setCartItems([]); setClientForDivida(null); setIsAddDividaModal(true); }}
              className="bg-gradient-to-r from-black to-gray-800 hover:from-black hover:to-gray-700 text-white shadow-lg"
            >
              <PanelTopInactiveIcon className="w-4 h-4 mr-2" />Dívida
            </Button>
          )}

          {canCreate && (
            <Button
              onClick={() => setIsModalOpen(true)}
              className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white shadow-lg shadow-violet-200"
            >
              <UserPlus className="w-4 h-4 mr-2" />Novo Cliente
            </Button>
          )}

          {canPrint && (
            <Button onClick={handlePrint}>
              {isPrinting ? <LoaderCircle className="size-4 mr-2 animate-spin" /> : <Printer />}
              Imprimir
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-0 shadow-sm bg-gradient-to-br from-white to-violet-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div><p className="text-xs text-gray-600">Total de Clientes</p><p className="text-2xl font-bold text-violet-700">{localClients?.length || 0}</p></div>
              <div className="p-2 bg-violet-100 rounded-lg"><Users className="w-5 h-5 text-violet-600" /></div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm bg-gradient-to-br from-white to-green-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div><p className="text-xs text-gray-600">Com Dívidas</p><p className="text-2xl font-bold text-green-700">{comDividas?.length}</p></div>
              <div className="p-2 bg-green-100 rounded-lg"><Receipt className="w-5 h-5 text-green-600" /></div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm bg-gradient-to-br from-white to-blue-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div><p className="text-xs text-gray-600">Com Telefone</p><p className="text-2xl font-bold text-blue-700">{localClients?.filter((c: Client) => c.telefone && c.telefone !== "0").length || 0}</p></div>
              <div className="p-2 bg-blue-100 rounded-lg"><Phone className="w-5 h-5 text-blue-600" /></div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input placeholder="Pesquisar clientes por nome ou telefone..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10 border-0 shadow-sm bg-white focus-visible:ring-violet-500" />
      </div>

      {viewMode === "card" && (
        <>
          {filteredClients.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-gray-500">
              <Users className="w-16 h-16 mb-4 opacity-20" />
              <p className="text-lg font-medium">Nenhum cliente encontrado</p>
              <p className="text-sm">Tente ajustar os termos de pesquisa</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {filteredClients.map((client: Client) => {
                const temDivida = localDividas?.some((d: Divida) => d.client_id === client.id_client && d.approval === "NAO_PAGAS");
                const totalDividasClient = localDividas?.filter((d: Divida) => d.client_id === client.id_client && d.approval === "NAO_PAGAS").length || 0;
                return (
                  <Card key={client.id_client} className="group relative overflow-hidden border-0 shadow-md hover:shadow-xl transition-all duration-300 bg-white rounded-2xl">
                    <div className={`h-28 bg-gradient-to-br ${temDivida ? "from-red-500 to-red-600" : "from-violet-600 to-purple-600"} relative overflow-hidden`}>
                      <div className="absolute -top-8 -right-8 w-24 h-24 bg-white/10 rounded-full" />
                      <div className="absolute -bottom-6 -left-6 w-20 h-20 bg-white/10 rounded-full" />
                      <div className="absolute top-4 right-4 w-8 h-8 bg-white/10 rounded-full" />
                      {temDivida && (
                        <div className="absolute top-3 left-4 bg-white/20 rounded-full px-2 py-0.5 text-xs text-white font-medium">
                          Em dívida
                        </div>
                      )}
                    </div>
                    <div className="absolute top-16 left-1/2 transform -translate-x-1/2">
                      <div className={`w-16 h-16 rounded-2xl border-4 border-white shadow-lg flex items-center justify-center text-xl font-bold text-white ${temDivida ? "bg-red-500" : "bg-violet-600"}`}>
                        {getInitials(client.name)}
                      </div>
                    </div>
                    <div className="pt-12 pb-4 px-4">
                      <div className="text-center mb-3">
                        <h3 className="font-semibold text-gray-900 text-sm truncate">{client.name}</h3>
                        <div className="flex items-center justify-center gap-2 mt-1">
                          {client.nif && client.nif !== "0" && (
                            <span className="text-xs text-gray-500 flex items-center gap-1"><Hash className="w-3 h-3" />{client.nif}</span>
                          )}
                        </div>
                      </div>
                      <div className="space-y-1.5 text-xs">
                        <div className="flex items-center gap-2 text-gray-600">
                          <Phone className="w-3 h-3 text-gray-400" />
                          <span className="truncate">{client.telefone && client.telefone !== "0" ? client.telefone : "Sem telefone"}</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-600">
                          <Receipt className="w-3 h-3 text-gray-400" />
                          <span>{totalDividasClient} dívida(s)</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-center gap-1 mt-3 pt-3 border-t border-gray-100 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        {canManageClients && (
                          <Button onClick={() => handleEdit(client)} className="h-7 w-7 bg-transparent hover:bg-yellow-100 shadow-none p-0" title="Editar">
                            <PencilIcon className="w-3.5 h-3.5 text-yellow-600" />
                          </Button>
                        )}
                        {canManageClients && (
                          <Button onClick={() => setClientToDelete(client.id_client)} className="h-7 w-7 bg-transparent hover:bg-red-100 shadow-none p-0" title="Eliminar">
                            <Trash2Icon className="w-3.5 h-3.5 text-red-600" />
                          </Button>
                        )}
                        <Button onClick={() => handleViewDividas(client)} className="h-7 w-7 bg-transparent hover:bg-blue-100 shadow-none p-0" title="Ver Dívidas">
                          <EyeIcon className="w-3.5 h-3.5 text-blue-600" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </>
      )}

      {viewMode === "table" && (
        <Card className="border-0 shadow-lg overflow-hidden">
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-gray-50">
                <TableRow>
                  <TableHead className="text-xs font-semibold text-gray-600">Cliente</TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600">NIF</TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600">Telefone</TableHead>
                  <TableHead className="text-xs font-semibold text-gray-600 text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredClients.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-12">
                      <div className="flex flex-col items-center text-gray-500"><Users className="w-12 h-12 mb-3 opacity-20" /><p className="text-sm">Nenhum cliente encontrado</p></div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredClients.map((client: Client) => (
                    <TableRow key={client.id_client} className="hover:bg-gray-50 transition-colors group">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className={`h-8 w-8 rounded-full flex items-center justify-center text-white text-xs font-medium ${localDividas?.some((d: Divida) => d.client_id === client.id_client && d.approval === "NAO_PAGAS") ? "bg-red-500" : "bg-gradient-to-br from-violet-500 to-purple-500"}`}>
                            {getInitials(client.name)}
                          </div>
                          <p className="font-medium text-sm">{client.name}</p>
                        </div>
                      </TableCell>
                      <TableCell><span className="text-sm text-gray-600">{client.nif && client.nif !== "0" ? client.nif : "Não tem NIF"}</span></TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2"><Phone className="w-3 h-3 text-gray-400" /><span className="text-sm text-gray-600">{client.telefone && client.telefone !== "0" ? client.telefone : "Não tem telefone"}</span></div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
                          {canManageClients && (
                            <Button className="h-8 w-8 bg-transparent hover:bg-yellow-100 shadow-none p-0" onClick={() => handleEdit(client)} title="Editar"><PencilIcon className="w-4 h-4 text-yellow-600" /></Button>
                          )}
                          {canManageClients && (
                            <Button className="h-8 w-8 bg-transparent hover:bg-red-100 shadow-none p-0" onClick={() => setClientToDelete(client.id_client)} title="Eliminar"><Trash2Icon className="w-4 h-4 text-red-600" /></Button>
                          )}
                          <Button className="h-8 w-8 bg-transparent hover:bg-blue-100 shadow-none p-0" onClick={() => handleViewDividas(client)} title="Ver Dívidas"><EyeIcon className="w-4 h-4 text-blue-600" /></Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {isAddDividaModal && canCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <CardHeader className="bg-gradient-to-r from-black to-gray-600 text-white sticky top-0 z-10 rounded-t-xl">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Receipt className="w-5 h-5" />
                  Cadastrar Dívida
                </CardTitle>
                <Button variant="ghost" size="sm" onClick={() => { setIsAddDividaModal(false); clearCart(); setClientForDivida(null); }} className="text-white hover:bg-white/20">
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                  <User className="w-4 h-4 text-black" />
                  Cliente <span className="text-red-500">*</span>
                </label>
                <Select
                  value={clientForDivida?.id_client || ""}
                  onValueChange={(value) => {
                    const client = localClients.find((c: Client) => c.id_client === value);
                    setClientForDivida(client || null);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um cliente" />
                  </SelectTrigger>
                  <SelectContent>
                    {localClients.map((client: Client) => (
                      <SelectItem key={client.id_client} value={client.id_client}>
                        {client.name} {client.nif && `(${client.nif})`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {clientForDivida && (
                <>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                      <Package className="w-4 h-4 text-black" />
                      Produto <span className="text-red-500">*</span>
                    </label>
                    <div className="flex flex-col sm:flex-row gap-3">
                      <div className="flex-1">
                        <Select
                          value={selectedProduct?.id_product || ""}
                          onValueChange={(value) => {
                            const product = localProducts.find((p: any) => p.id_product === value);
                            setSelectedProduct(product || null);
                          }}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione um produto" />
                          </SelectTrigger>
                          <SelectContent>
                            {availableProducts?.map((p: any) => (
                              <SelectItem key={p.id_product} value={p.id_product}>
                                <div className="flex items-center justify-between w-full">
                                  <span>{p.name_product}</span>
                                  <span className="text-xs text-gray-500 ml-2">
                                    {formatCurrency(parseFloat(p.price))} | Estoque: {p.quantity}
                                  </span>
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="w-32">
                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-10 w-10 p-0"
                            onClick={() => setProductQuantity(Math.max(1, productQuantity - 1))}
                          >
                            <MinusCircle className="w-4 h-4" />
                          </Button>
                          <Input
                            type="number"
                            min={1}
                            max={selectedProduct ? Number(selectedProduct.quantity) : 999}
                            value={productQuantity}
                            onChange={(e) => setProductQuantity(Math.max(1, Number(e.target.value) || 1))}
                            className="w-16 text-center"
                          />
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-10 w-10 p-0"
                            onClick={() => {
                              if (selectedProduct) {
                                setProductQuantity(Math.min(
                                  productQuantity + 1,
                                  Number(selectedProduct.quantity)
                                ));
                              }
                            }}
                          >
                            <PlusCircle className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>

                      <div className="flex items-end">
                        <Button
                          onClick={addToCart}
                          disabled={!selectedProduct || productQuantity < 1}
                          className="bg-violet-600 hover:bg-violet-700 w-full sm:w-auto"
                        >
                          <Plus className="w-4 h-4 mr-2" />
                          Adicionar
                        </Button>
                      </div>
                    </div>
                  </div>

                  <div className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium flex items-center gap-2">
                        <ShoppingBag className="w-4 h-4 text-violet-600" />
                        Carrinho
                        <Badge variant="outline">{cartItems.length} itens</Badge>
                      </h4>
                      {cartItems.length > 0 && (
                        <Button variant="ghost" size="sm" onClick={clearCart} className="text-red-500 hover:text-red-700">
                          <X className="w-4 h-4 mr-1" />Limpar
                        </Button>
                      )}
                    </div>

                    {cartItems.length === 0 ? (
                      <div className="text-center py-8 text-gray-500">
                        <Archive className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                        <p>Carrinho vazio</p>
                        <p className="text-sm">Adicione produtos para criar a dívida</p>
                      </div>
                    ) : (
                      <div className="space-y-3 max-h-64 overflow-y-auto">
                        {cartItems.map((item) => (
                          <Card key={item.product.id_product} className="border border-gray-200">
                            <CardContent className="p-3">
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <p className="font-medium text-sm">{item.product.name_product}</p>
                                  <p className="text-xs text-gray-500">
                                    {formatCurrency(parseFloat(item.product.price))} / un
                                  </p>
                                </div>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => removeFromCart(item.product.id_product)}
                                  className="h-6 w-6 p-0 text-red-500 hover:text-red-700 hover:bg-red-50"
                                >
                                  <X className="w-4 h-4" />
                                </Button>
                              </div>
                              <div className="flex items-center justify-between mt-2">
                                <div className="flex items-center gap-2">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-7 w-7 p-0"
                                    onClick={() => updateCartQuantity(item.product.id_product, item.quantity - 1)}
                                  >
                                    <MinusCircle className="w-3 h-3" />
                                  </Button>
                                  <span className="w-8 text-center font-medium">{item.quantity}</span>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-7 w-7 p-0"
                                    onClick={() => updateCartQuantity(item.product.id_product, item.quantity + 1)}
                                    disabled={item.quantity >= Number(item.product.quantity)}
                                  >
                                    <PlusCircle className="w-3 h-3" />
                                  </Button>
                                </div>
                                <span className="font-semibold text-violet-600 text-sm">
                                  {formatCurrency(parseFloat(item.product.price) * item.quantity * 1.14)}
                                </span>
                              </div>
                            </CardContent>
                          </Card>
                        ))}

                        <div className="border-t pt-3 mt-3">
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Subtotal (sem IVA)</span>
                            <span className="font-medium">{formatCurrency(totalCartValue)}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600">IVA (14%)</span>
                            <span className="font-medium">{formatCurrency(totalCartValue * 0.14)}</span>
                          </div>
                          <div className="flex justify-between font-semibold text-base mt-2 pt-2 border-t">
                            <span>Total da Dívida</span>
                            <span className="text-red-600">{formatCurrency(totalCartWithIVA)}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex justify-end gap-2 pt-4">
                    <Button variant="outline" onClick={() => { setIsAddDividaModal(false); clearCart(); setClientForDivida(null); }}>
                      Cancelar
                    </Button>
                    <Button
                      className="bg-gradient-to-r from-black to-gray-600 hover:from-black hover:to-gray-700"
                      onClick={handleFinalizeDivida}
                      disabled={cartItems.length === 0 || !clientForDivida}
                    >
                      <Check className="w-4 h-4 mr-2" />
                      Emitir Dívida
                    </Button>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {currentFaturaData && (
        <VisualizarFaturaDivida
          open={visualizerOpen}
          onClose={() => {
            setVisualizerOpen(false);
            setCurrentFaturaData(null);
          }}
          faturaData={currentFaturaData}
          onPrintComplete={() => toast.success("Fatura impressa!")}
        />
      )}

      {isModalOpen && canCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <Card className="w-full max-w-md">
            <CardHeader className="bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-t-xl">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <UserPlus className="w-5 h-5" />
                  Cadastrar Cliente
                </CardTitle>
                <Button variant="ghost" size="sm" onClick={() => setIsModalOpen(false)} className="text-white hover:bg-white/20"><X className="w-4 h-4" /></Button>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 flex items-center gap-2"><User className="w-4 h-4 text-violet-600" />Nome</label>
                  <Input {...register("name", { required: "Nome é obrigatório" })} placeholder="Digite o nome do cliente" className="focus-visible:ring-violet-500" />
                  {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                    <IdCard className="w-4 h-4 text-violet-600" />
                    NIF (Opcional)
                  </label>
                  <Input {...register("nif")} placeholder="Digite o NIF" className="focus-visible:ring-violet-500" />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 flex items-center gap-2"><Phone className="w-4 h-4 text-violet-600" />Telefone (Opcional)</label>
                  <Input {...register("telefone")} placeholder="Digite o telefone" className="focus-visible:ring-violet-500" />
                </div>

                <div className="flex justify-end gap-2 pt-4">
                  <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>Cancelar</Button>
                  <Button type="submit" className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700" disabled={createMutation.isPending}>
                    {createMutation.isPending ? "Cadastrando..." : "Cadastrar"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {isModalDividaOpen && selectedClient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <CardHeader className="bg-gradient-to-r from-violet-600 to-purple-600 text-white sticky top-0 z-10 rounded-t-xl">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2"><Receipt className="w-5 h-5" />Dívidas de {selectedClient.name}</CardTitle>
                <Button variant="ghost" size="sm" onClick={() => setIsModalDividaOpen(false)} className="text-white hover:bg-white/20"><X className="w-4 h-4" /></Button>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
                <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2"><User className="w-4 h-4 text-violet-600" />Informações do Cliente</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div><p className="text-xs text-gray-500">Nome</p><p className="text-sm font-medium">{selectedClient.name}</p></div>
                  <div><p className="text-xs text-gray-500">NIF</p><p className="text-sm">{selectedClient.nif || "Não informado"}</p></div>
                  <div><p className="text-xs text-gray-500">Telefone</p><p className="text-sm">{selectedClient.telefone || "Não informado"}</p></div>
                  <div><p className="text-xs text-gray-500">Total em Dívida</p><p className="text-sm font-bold text-red-600">{new Intl.NumberFormat("pt-AO", { style: "currency", currency: "AOA" }).format(clientDividas.filter((inv) => inv.approval !== "PAGAS").reduce((sum, inv) => sum + (Number(inv.price) || 0), 0))}</p></div>
                </div>
              </div>
              {isLoadingDividas ? (
                <div className="flex items-center justify-center py-8"><LoaderCircle className="h-8 w-8 animate-spin text-violet-600" /></div>
              ) : clientDividas.length === 0 ? (
                <div className="text-center py-8"><div className="inline-flex p-4 bg-gray-100 rounded-full mb-4"><Receipt className="w-12 h-12 text-gray-400" /></div><h3 className="text-lg font-semibold text-gray-900 mb-2">Nenhuma dívida encontrada</h3><p className="text-sm text-gray-500">Este cliente não possui dívidas registradas</p></div>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    <div className="bg-red-50 rounded-lg p-3 border border-red-200"><p className="text-xs text-red-600">Total em Débito</p><p className="text-lg font-bold text-red-700">{new Intl.NumberFormat("pt-AO", { style: "currency", currency: "AOA" }).format(clientDividas.filter((inv) => inv.approval !== "PAGAS").reduce((sum, inv) => sum + (Number(inv.price) || 0), 0))}</p></div>
                    <div className="bg-green-50 rounded-lg p-3 border border-green-200"><p className="text-xs text-green-600">Total Pago</p><p className="text-lg font-bold text-green-700">{new Intl.NumberFormat("pt-AO", { style: "currency", currency: "AOA" }).format(clientDividas.filter((inv) => inv.approval === "PAGAS").reduce((sum, inv) => sum + (Number(inv.price) || 0), 0))}</p></div>
                    <div className="bg-blue-50 rounded-lg p-3 border border-blue-200"><p className="text-xs text-blue-600">Total Geral</p><p className="text-lg font-bold text-blue-700">{new Intl.NumberFormat("pt-AO", { style: "currency", currency: "AOA" }).format(clientDividas.reduce((sum, inv) => sum + (Number(inv.price) || 0), 0))}</p></div>
                    <div className="bg-purple-50 rounded-lg p-3 border border-purple-200"><p className="text-xs text-purple-600">Quantidade</p><p className="text-lg font-bold text-purple-700">{clientDividas.length} dívida(s)</p></div>
                  </div>
                  {clientDividas.map((divida: Divida) => (
                    <Card key={divida.id_divida} className={`border-l-4 ${divida.approval === "PAGAS" ? "border-l-green-500" : "border-l-red-500"} border border-gray-200 hover:shadow-md transition-shadow`}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${divida.approval === "PAGAS" ? "bg-green-100" : "bg-red-100"}`}>
                              {divida.approval === "PAGAS" ? <CheckCircle className="w-5 h-5 text-green-600" /> : <AlertCircle className="w-5 h-5 text-red-600" />}
                            </div>
                            <div><p className="font-semibold text-gray-900">{new Intl.NumberFormat("pt-AO", { style: "currency", currency: "AOA" }).format(Number(divida.price) || 0)}</p><p className="text-xs text-gray-500">ID: {divida.id_divida.slice(0, 8)}...</p></div>
                          </div>
                          {getStatusBadge(divida.approval)}
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2 text-sm"><Calendar className="w-4 h-4 text-gray-400" /><span className="text-gray-600">Data:</span><span className="font-medium">{new Date(divida.date).toLocaleDateString("pt-PT")}</span></div>
                            <div className="flex items-center gap-2 text-sm"><Clock className="w-4 h-4 text-gray-400" /><span className="text-gray-600">Hora:</span><span className="font-medium">{new Date(divida.date).toLocaleTimeString("pt-PT")}</span></div>
                          </div>
                          <div className="space-y-2">
                            <div className="flex items-center gap-2 text-sm"><Package className="w-4 h-4 text-gray-400" /><span className="text-gray-600">Produto:</span><span className="font-medium">{divida.products?.name_product || "N/A"}</span></div>
                            {divida.quantity && <div className="flex items-center gap-2 text-sm"><span className="text-gray-600">Qtd:</span><span className="font-medium">{divida.quantity}</span></div>}
                          </div>
                        </div>
                        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                          <div className="flex items-center gap-2">
                            <Switch checked={divida.approval === "PAGAS"} onCheckedChange={() => handleToggleApproval(divida)} className={divida.approval === "PAGAS" ? "bg-green-500" : "bg-red-500"} />
                            <span className="text-sm text-gray-600">{divida.approval === "PAGAS" ? "Pago" : "Pendente"}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button type="button" variant="outline" size="sm" onClick={() => handleViewDividaDetails(divida)} className="text-blue-600 border-blue-200 hover:bg-blue-50"><Eye className="w-4 h-4 mr-1" />Detalhes</Button>
                            <Button type="button" variant="outline" size="sm" onClick={() => handlePrintDivida(divida)} className="text-gray-600"><Printer className="w-4 h-4 mr-1" />Imprimir</Button>
                            {canManageClients && (
                              <Button type="button" variant="ghost" size="sm" onClick={() => handleDeleteDivida(divida.id_divida)} className="text-red-600 hover:bg-red-50"><Trash2Icon className="w-4 h-4" /></Button>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {selectedDivida && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <Card className="w-full max-w-lg">
            <CardHeader className="bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-t-xl">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2"><FileText className="w-5 h-5" />Detalhes da Dívida</CardTitle>
                <Button variant="ghost" size="sm" onClick={() => setSelectedDivida(null)} className="text-white hover:bg-white/20"><X className="w-4 h-4" /></Button>
              </div>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><p className="text-xs text-gray-500">ID</p><p className="text-sm font-mono">{selectedDivida.id_divida}</p></div>
                <div><p className="text-xs text-gray-500">Status</p>{getStatusBadge(selectedDivida.approval)}</div>
                <div><p className="text-xs text-gray-500">Valor</p><p className="text-xl font-bold text-violet-600">{new Intl.NumberFormat("pt-AO", { style: "currency", currency: "AOA" }).format(Number(selectedDivida.price) || 0)}</p></div>
                <div><p className="text-xs text-gray-500">Data</p><p className="text-sm">{new Date(selectedDivida.date).toLocaleString("pt-PT")}</p></div>
              </div>
              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setSelectedDivida(null)}>Fechar</Button>
                <Button onClick={() => handlePrintDivida(selectedDivida)} className="bg-violet-600 hover:bg-violet-700"><Printer className="w-4 h-4 mr-2" />Imprimir</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {isEditModalOpen && canManageClients && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <Card className="w-full max-w-md">
            <CardHeader className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white rounded-t-xl">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2"><PencilIcon className="w-5 h-5" />Editar Cliente</CardTitle>
                <Button variant="ghost" size="sm" onClick={() => { setIsEditModalOpen(false); setClientToEdit(null); }} className="text-white hover:bg-white/20"><X className="w-4 h-4" /></Button>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-2"><label className="text-sm font-medium text-gray-700 flex items-center gap-2"><User className="w-4 h-4 text-yellow-600" />Nome</label><Input {...register("name")} className="focus-visible:ring-yellow-500" /></div>
                <div className="space-y-2"><label className="text-sm font-medium text-gray-700 flex items-center gap-2"><Hash className="w-4 h-4 text-yellow-600" />NIF</label><Input {...register("nif")} className="focus-visible:ring-yellow-500" /></div>
                <div className="space-y-2"><label className="text-sm font-medium text-gray-700 flex items-center gap-2"><Phone className="w-4 h-4 text-yellow-600" />Telefone</label><Input {...register("telefone")} className="focus-visible:ring-yellow-500" /></div>
                <div className="flex justify-end gap-2 pt-4">
                  <Button type="button" variant="outline" onClick={() => { setIsEditModalOpen(false); setClientToEdit(null); }}>Cancelar</Button>
                  <Button type="submit" className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600" disabled={editMutation.isPending}>{editMutation.isPending ? "Salvando..." : "Salvar"}</Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      <Dialog open={!!clientToDelete} onOpenChange={(open) => { if (!open) setClientToDelete(null); }}>
        <DialogContent className="sm:max-w-md" onPointerDownOutside={(e) => e.preventDefault()}>
          <DialogHeader>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 mb-4">
              <BadgeInfo className="h-6 w-6 text-red-500" />
            </div>
            <DialogTitle className="text-center text-xl">Eliminar Cliente</DialogTitle>
            <DialogDescription className="text-center pt-2">
              Tens certeza que desejas eliminar este cliente?
              {clientToDelete && (
                <span className="block mt-1 font-medium text-gray-700">
                  {localClients.find((c) => c.id_client === clientToDelete)?.name}
                </span>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="sm:justify-end sm:space-x-2 flex flex-col sm:flex-row gap-2 mt-4">
            <Button variant="outline" onClick={() => setClientToDelete(null)} className="flex-1">Não</Button>
            <Button onClick={() => { if (clientToDelete) handleDelete(clientToDelete); }} className="flex-1 bg-red-500 hover:bg-red-600 text-white">Sim, Eliminar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Clientes;