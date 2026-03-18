import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
// import {View, Text, StyleSheet, Image} from "@react-pdf/renderer";
// import dayjs from "dayjs";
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
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface IClient {
  id: string;
  name: string;
  nif?: string;
}

export const Vendas = () => {
  const user = useAuthStore();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState<IClient | null>(null);
  const [isPrinting, setIsPrinting] = useState(false);
  const [visualizerPrint, setVisualizerPrint] = useState(false);
  const [selectedProducts, setSelectedProducts] = useState<IProduct[]>([]);
  const [saleQuantities, setSaleQuantities] = useState<Record<string, number>>(
    {},
  );
  const [pendingSale, setPendingSale] = useState<{
    product: IProduct;
    quantity: number;
    cliente: IClient;
  } | null>(null);
  const [selectedPayment, setSelectedPayment] = useState<
    "CACHE" | "TPA" | "MULTICAIXA_EXPRESS" | null
  >(null);

  const { data: clients = [] } = useQuery({
    queryKey: ["clients"],
    queryFn: async () => clientRoutes.getAll(),
  });

  const { data: products = [], isLoading: loadingProducts } = useQuery({
    queryKey: ["produtos-vendidos"],
    queryFn: async () => productRoutes.getAll(),
  });

  const paymentMethods = [
    {
      value: "CACHE",
      label: "Dinheiro",
      icon: <Banknote className="w-4 h-4" />,
    },
    { value: "TPA", label: "TPA", icon: <CreditCard className="w-4 h-4" /> },
    {
      value: "MULTICAIXA_EXPRESS",
      label: "Multicaixa Express",
      icon: <Smartphone className="w-4 h-4" />,
    },
  ];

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

  const getNextInvoiceNumber = () => {
    if (typeof window === "undefined") return "001";
    const today = new Date().toLocaleDateString("pt-AO", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
    const key = `invoice-count-${today}`;
    const current = parseInt(localStorage.getItem(key) || "0", 10);
    const next = current + 1;
    localStorage.setItem(key, next.toString());
    return String(next).padStart(3, "0");
  };

  const handleSellProduct = async (
    product: IProduct,
    quantity: number,
    cliente: IClient,
  ) => {
    const availableQty = Number(product.quantity);
    if (quantity <= 0 || quantity > availableQty) {
      toast.error("Quantidade inválida ou insuficiente!");
      return;
    }
    try {
      const newQuantity = availableQty - quantity;

      // Atualizar o produto no estoque
      await productRoutes.updateProduct(product.id_product, {
        ...product,
        quantity: newQuantity.toString(),
        estado: newQuantity === 0 ? "VENDIDO" : "VENDENDO",
        category: product.category ?? "Sem categoria",
        created_at: new Date(product.created_at).toISOString(),
        updated_at: new Date().toISOString(),
      });

      // Registrar a venda
      await vendaRoutes.createVenda({
        name_product: product.name_product,
        category: product.category ?? "Sem categoria",
        methodPayment: selectedPayment ?? "CACHE",
        date_validate: product.date_validate,
        price: product.price,
        quantity: String(quantity),
        estado: "VENDIDO",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        date_venda: new Date(),
      });

      setSelectedClient(cliente);
      toast.success("Produto vendido com sucesso!");
      queryClient.invalidateQueries({ queryKey: ["produtos-vendidos"] });

      // Limpar seleção
      setSelectedProducts([]);
      setSaleQuantities({});
      setSelectedPayment(null);
      setSelectedClient(null);
    } catch (error) {
      toast.error("Erro ao vender produto!");
      console.error(error);
    }
  };

  const handleSell = async () => {
    if (!selectedClient) {
      toast.error("Selecione um cliente para finalizar a venda!");
      return;
    }

    if (!selectedPayment) {
      toast.error("Selecione uma forma de pagamento para finalizar a venda!");
      return;
    }

    // Validar quantidades
    for (let p of selectedProducts) {
      const qty = saleQuantities[p.id_product] || 0;
      const available = Number(p.quantity);
      if (qty < 1 || qty > available) {
        toast.error(`Quantidade inválida para o produto ${p.name_product}!`);
        return;
      }
    }

    try {
      // Processar cada produto individualmente
      for (let p of selectedProducts) {
        const qty = saleQuantities[p.id_product] || 0;
        const newQuantity = Number(p.quantity) - qty;

        // Atualizar o produto no estoque
        await productRoutes.updateProduct(p.id_product, {
          ...p,
          quantity: newQuantity.toString(),
          estado: newQuantity === 0 ? "VENDIDO" : "VENDENDO",
          category: p.category ?? "Sem categoria",
          created_at: new Date(p.created_at).toISOString(),
          updated_at: new Date().toISOString(),
        });

        // Registrar a venda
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

      // Imprimir fatura
      if (selectedProducts.length === 1) {
        printInvoice(
          selectedProducts[0],
          saleQuantities[selectedProducts[0].id_product] || 0,
          selectedClient,
        );
      } else {
        printInvoiceAll();
      }

      // Limpar estado e mostrar sucesso
      queryClient.invalidateQueries({ queryKey: ["produtos-vendidos"] });
      setIsModalOpen(false);
      setSelectedProducts([]);
      setSaleQuantities({});
      setSelectedPayment(null);
      setSelectedClient(null);
      toast.success("Venda realizada com sucesso!");
    } catch (error) {
      toast.error("Erro ao finalizar venda!");
      console.error(error);
    }
  };

  const printInvoiceAll = () => {
    const inv = getNextInvoiceNumber();
    let subtotal = 0;
    const htmlItems = selectedProducts
      .map((p) => {
        const quantity = saleQuantities[p.id_product] || 0;
        const price = parseFloat(p.price || "0");
        const amount = price * quantity;
        subtotal += amount;
        return `
          <tr>
            <td>${p.name_product}</td>
            <td>${quantity}</td>
            <td>${price.toFixed(2)}</td>
            <td>${(price * quantity).toFixed(2)}</td>
          </tr>
        `;
      })
      .join("");

    const iva = subtotal * 0.14;
    const total = subtotal + iva;
    const clientName = selectedClient?.name ?? "Consumidor Final";

    const html = `
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; font-size: 12px; padding: 20px; }
            h1 { color: #333; border-bottom: 2px solid #8b5cf6; padding-bottom: 10px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f8f9fa; }
            .center { text-align: center; margin-top: 30px; }
            .total { font-weight: bold; font-size: 14px; margin-top: 20px; text-align: right; }
          </style>
        </head>
        <body>
          <h1>Fatura Nº ${inv}</h1>
          <p><strong>Cliente:</strong> ${clientName}</p>
          <p><strong>Forma de Pagamento:</strong> ${paymentMethods.find((m) => m.value === selectedPayment)?.label || "Dinheiro"}</p>
          <table>
            <thead>
              <tr>
                <th>Produto</th>
                <th>Quantidade</th>
                <th>Preço Unit.</th>
                <th>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              ${htmlItems}
            </tbody>
          </table>
          <div class="total">
            <p>Subtotal: ${subtotal.toFixed(2)} Kz</p>
            <p>IVA (14%): ${iva.toFixed(2)} Kz</p>
            <p><strong>TOTAL: ${total.toFixed(2)} Kz</strong></p>
          </div>
          <div class="center">
            <p>Obrigado pela preferência!<br/>Volte sempre!</p>
          </div>
        </body>
      </html>
    `;

    const win = window.open("", "_blank");
    if (win) {
      win.document.write(html);
      win.document.close();
      win.focus();
      win.print();
    }
  };

  const printInvoice = (
    product: IProduct,
    quantity: number,
    cliente: IClient,
  ) => {
    const price = parseFloat(product.price || "0");
    const subtotal = price * quantity;
    const iva = subtotal * 0.14;
    const total = subtotal + iva;
    const invoiceNumber = getNextInvoiceNumber();
    const nomeClient = cliente?.name ?? "Consumidor Final";

    const content = `
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; font-size: 11px; padding: 10px; width: 80mm; margin: 0 auto; }
            .center { text-align: center; }
            .line { border-top: 1px dashed #000; margin: 10px 0; }
            table { width: 100%; border-collapse: collapse; }
            td, th { padding: 5px; }
            .right { text-align: right; }
            .bold { font-weight: bold; }
          </style>
        </head>
        <body>
          <div class="center">
            <strong>EKO - COMÉRCIO GERAL (SU), LDA</strong><br/>
            Rua Bairro Tala Hady, Nº A<br/>
            Município do Cazenga - LUANDA, ANGOLA<br/>
            NIF: 5003862524
          </div>
          <div class="line"></div>
          <div class="center">
            <strong>FATURA-RECIBO Nº FR ${invoiceNumber}</strong><br/>
            <small>Data: ${new Date().toLocaleDateString("pt-AO")} Hora: ${new Date().toLocaleTimeString()}</small>
          </div>
          <div class="line"></div>
          <p><strong>Cliente:</strong> ${nomeClient}</p>
          <table>
            <thead>
              <tr>
                <th>Qtd</th>
                <th>Descrição</th>
                <th class="right">P.Unit</th>
                <th class="right">Total</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>${quantity}</td>
                <td>${product.name_product}</td>
                <td class="right">${price.toFixed(2)}</td>
                <td class="right">${subtotal.toFixed(2)}</td>
              </tr>
            </tbody>
          </table>
          <div class="line"></div>
          <table>
            <tr>
              <td colspan="3">IVA (14%)</td>
              <td class="right">${iva.toFixed(2)}</td>
            </tr>
            <tr class="bold">
              <td colspan="3">TOTAL (Kz)</td>
              <td class="right">${total.toFixed(2)}</td>
            </tr>
          </table>
          <div class="line"></div>
          <p><strong>Forma de Pagamento:</strong> ${paymentMethods.find((m) => m.value === selectedPayment)?.label || "Dinheiro"}</p>
          <p><strong>Operador:</strong> ${user?.user?.name}</p>
          <div class="line"></div>
          <div class="center">
            <small>Documento processado por computador.<br/>Obrigado pela preferência! Volte sempre!</small>
          </div>
        </body>
      </html>
    `;

    const printWindow = window.open("", "_blank", "width=800,height=600");
    if (printWindow) {
      printWindow.document.write(content);
      printWindow.document.close();
      printWindow.focus();
      printWindow.print();
    }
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

  if (!products?.length) {
    return (
      <div className="p-8 text-center">
        <div className="inline-flex p-4 bg-gray-100 rounded-full mb-4">
          <Package className="w-12 h-12 text-gray-400" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Nenhum produto disponível
        </h3>
        <p className="text-sm text-gray-500">
          Adicione produtos ao estoque para começar a vender
        </p>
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
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
            Vendas
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Gerencie as vendas e realize transações
          </p>
        </div>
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
                const validateDate = new Date(e.date_validate);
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
                  Detalhes da Venda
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
                      variant={
                        selectedPayment === method.value ? "default" : "outline"
                      }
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
                  onValueChange={(value) => {
                    const client = clients.find(
                      (c: IClient) => c.name === value,
                    );
                    if (client) setSelectedClient(client);
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Selecione um cliente" />
                  </SelectTrigger>
                  <SelectContent>
                    {clients.map((client: IClient) => (
                      <SelectItem key={client.id} value={client.name}>
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4" />
                          {client.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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
                                  if (current > 1) {
                                    handleQuantityChange(
                                      p.id_product,
                                      current - 1,
                                    );
                                  }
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
                                  if (current < Number(p.quantity)) {
                                    handleQuantityChange(
                                      p.id_product,
                                      current + 1,
                                    );
                                  }
                                }}
                              >
                                <PlusCircle className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>

                          <div className="text-right">
                            <label className="text-xs text-gray-500 mb-1 block">
                              Subtotal
                            </label>
                            <p className="font-semibold text-violet-600">
                              {(
                                parseFloat(p.price) *
                                (saleQuantities[p.id_product] || 1)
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
                      <span className="text-gray-600">Subtotal</span>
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
                        <span>Total</span>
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
                  onClick={() => {
                    const invalid = selectedProducts.some((p) => {
                      const qty = saleQuantities[p.id_product] || 0;
                      const available = Number(p.quantity);
                      return qty < 1 || qty > available;
                    });

                    if (invalid) {
                      toast.error("Quantidade inválida ou insuficiente!");
                      return;
                    }

                    if (selectedProducts.length === 1) {
                      setPendingSale({
                        product: selectedProducts[0],
                        quantity:
                          saleQuantities[selectedProducts[0].id_product] || 0,
                        cliente: selectedClient!,
                      });
                      setIsModalOpen(false);
                      setIsPrinting(true);
                    } else {
                      handleSell();
                    }
                  }}
                >
                  Confirmar Venda
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {visualizerPrint && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-3">
          <Card className="w-full max-w-3xl">
            <CardHeader className="bg-gradient-to-r rounded-t-lg from-violet-600 to-purple-600 text-white">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Printer className="w-5 h-5" />
                Detalhes da Fatura
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div className="flex flex-col gap-2">
                {/* <View style={styles.container}>
                  <Text style={styles._class}>
                    TURMA: <Text style={styles.highlight}>{"-"}</Text>
                  </Text>
                  <Image style={styles.logo} src="/ipil_icon.jpg" />
                  <Image style={styles.carimb} src="/CARIMBO IPIL.jpg" />
                  <Text style={styles.cleanTitle}>
                    INSTITUTO POLITÉCNICO INDUSTRIAL DE LUANDA
                  </Text>
                  <Text style={styles.cleanTitle}>(GABINETE DO DIRECTOR)</Text>
                  <Text style={styles.title}>CONVOCATÓRIA</Text>
                  <Text style={styles.mainText}>
                    A Direcção do Instituto Politécnico Industrial de Luanda
                    supracitada, vem por intermédio desta convocar o (a)
                    Encarregado(a) de educação de{" "}
                    <Text style={styles.highlight}>{name}</Text> para um{" "}
                    <Text style={styles.highlight}>{"Subject"}</Text> a ter lugar
                    no{" "}
                    <Text style={styles.highlight}>
                      dia {"Dia"},
                    </Text>{" "}
                    {dayjs("beginDate").format(" dddd, ")} das{" "}
                    <Text style={styles.highlight}>
                      {"beginTime"} às {"endTime"}
                    </Text>{" "}
                    na sala{" "}
                    <Text style={styles.highlight}>
                      {typeof "room" === "number"
                        ? `n° ${"room"}`
                        : "room"}{" "}
                      ( {"room"} )
                    </Text>{" "}
                    desta instituição de ensino com a seguinte agenda:
                  </Text>
                  <View style={styles.pointsContainer}>
                    {Array.isArray("points").valueOf.length.toString().split(" ").map((point: any, index: any) => (
                      <Text style={styles.point} key={point}>
                        • {point}
                        {index !==  1 ? ";" : "."}
                      </Text>
                    ))}
                  </View>
                  <Text style={styles.highlight}>
                    Instituto Politécnico Industrial de Luanda, aos{" "}
                    {"currentDate"}
                  </Text>
                  <Text>
                    Obs.: A direcção da escola declina qualquer responsabilidade
                    decorrente da não comparência do(a) convocado(a).
                  </Text>
                </View> */}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      

      {/* Modal de Impressão */}
      {isPrinting && pendingSale && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <Card className="w-full max-w-md">
            <CardHeader className="bg-gradient-to-r from-violet-600 to-purple-600 text-white">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Printer className="w-5 h-5" />
                Imprimir Fatura
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <p className="text-center text-gray-600">
                Deseja imprimir a fatura da venda?
              </p>
              <div className="flex flex-col gap-2">
                <Button
                  onClick={async () => {
                    setVisualizerPrint(true);
                    setPendingSale(null);
                    setIsPrinting(false);
                  }}
                  className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                >
                  <Printer className="w-4 h-4 mr-2" />
                  Imprimir e Confirmar
                </Button>
                <Button
                  variant="outline"
                  onClick={async () => {
                    await handleSellProduct(
                      pendingSale.product,
                      pendingSale.quantity,
                      pendingSale.cliente,
                    );
                    setPendingSale(null);
                    setIsPrinting(false);
                  }}
                >
                  <Check className="w-4 h-4 mr-2" />
                  Confirmar sem Imprimir
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => {
                    setPendingSale(null);
                    setIsPrinting(false);
                    toast.info("Venda cancelada.");
                  }}
                >
                  <X className="w-4 h-4 mr-2" />
                  Cancelar
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

// const styles = StyleSheet.create({
//   _class: {
//     fontSize: 14,
//     position: "absolute",
//     top: 0,
//     right: 0,
//   },
//   logo: {
//     height: 80,
//     width: 80,
//     marginHorizontal: "auto",
//   },
//   carimb: {
//     height: 70,
//     position: "absolute",
//     top: 5,
//     left: 10,
//   },
//   title: {
//     textTransform: "uppercase",
//     fontWeight: "bold",
//     textAlign: "center",
//   },
//   cleanTitle: {
//     textAlign: "center",
//   },
//   mainText: {
//     textAlign: "justify",
//     textIndent: 30,
//   },
//   highlight: {
//     fontWeight: "bold",
//   },
//   pointsContainer: {
//     display: "flex",
//     flexDirection: "column",

//     gap: 3,
//   },
//   point: { textIndent: 30 },
//   container: {
//     fontSize: 12,
//     fontFamily: "Segoe UI",
//     display: "flex",
//     flexDirection: "column",
//     justifyContent: "center",
//     gap: 8,
//     marginVertical: 35,
//   },
// });

