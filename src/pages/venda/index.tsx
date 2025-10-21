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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { clientRoutes } from "@/modules/services/api/clients";
import { productRoutes } from "@/modules/services/api/product";
import { vendaRoutes } from "@/modules/services/api/vendas";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Trash2Icon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
// import { format } from "date-fns";

interface IProduct {
  id_product: string;
  name_product?: string;
  category?: string;
  logo: string | null;
  created_at: Date;
  updated_at?: string;
  date_validate: Date;
  date_venda?: Date;
  price: string;
  quantity: string;
  methodPayment: "MULTICAIXA_EXPRESS" | "CACHE" | "TPA";
  estado: "NAO_VENDIDO" | "VENDIDO" | "EXPIRADO" | "VENDENDO";
}

interface IClient {
  id: string;
  name: string;
  telefone: string;
}

export const Vendas = () => {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState<IClient | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<IProduct | null>(null);
  const [isPrinting, setIsPrinting] = useState(false);
  const [selectedProducts, setSelectedProducts] = useState<IProduct[]>([]);
  const [saleQuantities, setSaleQuantities] = useState<Record<string, number>>(
    {}
  );
  const [pendingSale, setPendingSale] = useState<{
    product: IProduct;
    quantity: number;
    cliente: IClient;
  } | null>(null);

  const { data: clients } = useQuery({
    queryKey: ["clients"],
    queryFn: async () => {
      const response = await clientRoutes.getAll();
      return response;
    },
  });

  const { data: methodPayment } = useQuery({
    queryKey: ["methodPayment"],
    queryFn: async () => {
      const response = await productRoutes.getAll();
      return response;
    },
  });

  const { data: products } = useQuery({
    queryKey: ["produtos-vendidos"],
    queryFn: async () => {
      const response = await productRoutes.getAll();
      return response;
    },
  });

  const toggleProduct = (p: IProduct, checked: boolean) => {
    setSelectedProducts((prev) =>
      checked ? [...prev, p] : prev.filter((x) => x.id_product !== p.id_product)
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
      toast.success("Produto excluído com sucesso!");
      queryClient.invalidateQueries();
    } catch {
      toast.error("Erro ao excluir produto!");
    }
  };

  const getNextInvoiceNumber = () => {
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

  const handleSell = async (v: IProduct) => {
    for (let p of selectedProducts) {
      const qty = saleQuantities[p.id_product] || 0;
      const available = Number(p.quantity);
      if (qty < 1 || qty > available)
        return toast.error("Quantidade inválida ou insuficiente!");
    }
    for (let p of selectedProducts) {
      const qty = saleQuantities[p.id_product] || 0;
      const newQ = (Number(p.quantity) - qty).toString();

      await productRoutes.updateProduct(p.id_product, {
        ...p,
        quantity: newQ,
        estado:
          newQ === "0"
            ? "VENDIDO"
            : Number(p.quantity) === Number(newQ)
            ? p.estado
            : "VENDENDO",
        category: p.category ?? "Sem categoria",
        created_at:
          p.created_at instanceof Date
            ? p.created_at.toISOString()
            : p.created_at,
        updated_at: p.updated_at ?? new Date().toISOString(),
      });

      await productRoutes.createProduct({
        id_product: v.id_product ?? "",
        name_product: v.name_product,
        date_validate: v.date_validate,
        price: v.price,
        category: v.category ?? "Sem categoria",
        quantity: newQ,
        estado: Number(v.quantity) === 0 ? "VENDIDO" : "NAO_VENDIDO",
        date_venda: v.date_venda ?? new Date() ?? undefined,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });

      await vendaRoutes.createVenda({
        id: v.id_product ?? "",
        name_product: v.name_product,
        category: v.category ?? "Sem categoria",
        methodPayment: v.methodPayment ? "CACHE" : "TPA",
        date_validate: v.date_validate,
        price: v.price,
        quantity: newQ,
        estado: Number(v.quantity) === 0 ? "NAO_VENDIDO" : "VENDIDO",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        date_venda: v.date_venda ?? new Date(),
      });
    }
    queryClient.invalidateQueries();
    setIsModalOpen(false);
    toast.success("Fatura gerada com sucesso e estoque atualizado!");
    setIsPrinting(false);
    setSelectedProducts([]);
  };

  const isAnySwitchChecked = selectedProducts.length > 0;
  const filteredProducts = products
    ?.filter((product: IProduct) =>
      product.name_product?.toLowerCase().includes(searchTerm?.toLowerCase())
    )
    ?.filter((product: IProduct) => Number(product.quantity) > 0);

  const handleSellProduct = async (
    product: IProduct,
    quantity: number,
    cliente: IClient
  ) => {
    const availableQty = Number(product.quantity);

    if (quantity <= 0 || quantity > availableQty) {
      toast.error("Quantidade inválida ou insuficiente!");
      return;
    }
    try {
      const newQuantity = availableQty - quantity;
      await productRoutes.updateProduct(product.id_product, {
        ...product,
        quantity: newQuantity.toString(),
        estado:
          newQuantity === 0
            ? "VENDIDO"
            : Number(product.quantity) === newQuantity
            ? product.estado
            : "VENDENDO",
        category: product.category ?? "Sem categoria",
        created_at:
          product.created_at instanceof Date
            ? product.created_at.toISOString()
            : String(product.created_at),
        updated_at: product.updated_at
          ? String(product.updated_at)
          : new Date().toISOString(),
      });

      await vendaRoutes.createVenda({
        id: product.id_product ?? "",
        name_product: product.name_product,
        date_validate: product.date_validate,
        price: product.price,
        category: product.category ?? "Sem categoria",
        quantity: product.quantity,
        estado: Number(product.quantity) === 0 ? "VENDIDO" : "NAO_VENDIDO",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
      setSelectedClient(cliente);
      setSelectedProduct(product);
      toast.success("Produto vendido com sucesso!");
      queryClient.invalidateQueries();
    } catch (error) {
      toast.error("Erro ao vender produto!");
      console.error(error);
    }
  };

  const printInvoiceAll = () => {
    const inv = getNextInvoiceNumber();
    let subtotal = 0;
    let htmlItems = selectedProducts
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

    const clientName = selectedClient?.name ?? "Desconhecido";
    const paymentMethod = selectedProduct?.methodPayment ?? "CACHE";

    const totalSum = selectedProducts.reduce((sum, p) => {
      const quantity = saleQuantities[p.id_product] || 0;
      const price = parseFloat(p.price || "0");
      return sum + price * quantity;
    }, 0);

    const html = `
    <html>
     <style>
            body {
              font-family: Arial, sans-serif;
              font-size: 10px;
              padding: 10px;
              margin:auto;
              text-align:center;
            }
            .center {
              text-align: center;
              margin-bottom: 10px;
            }
            .line {
              border-top: 1px dashed #000;
              margin: 5px 0;
            }
            .table {
              width: 100%;
              border-collapse: collapse;
            }
              th, td{
              border:1px solid black;
              padding: 8px;
              font-size: 12px;
              }
            .table td {
              padding: 2px 0;
            }
              h1{
              text-align:left;
              font-size:30px;
              }
              p{
              text-align:left;
              }
          </style>
        </head>
        <body>
        <h1>Fatura Nº ${inv}</h1>
        <p>Cliente : ${clientName}</p>
        <p>Forma de pagamento : ${paymentMethod}</p>
        <table class="table" border="1">
        <tr>
        <th>Produtos</th>
        <th>Quantidade</th>
        <th>Preço Unitário</th>
        <th>Subtotal</th>
        </tr>
        ${htmlItems}
        <tr>
        <td colspan="2">IVA (14%)</td>
        <td>${iva.toFixed(2)}</td>
      <td>${totalSum}</td>
        </tr>
        <tr>
        <td colspan="3">Total</td>
        <td>${total.toFixed(2)}</td>
        </tr>
      
        </table>
        <br /><br />
            <div class="center">
            Obrigado pela preferência!<br/>
            Volte sempre!
          </div>
        </body>
    </html>`;

    const win = window.open("", "_blank");

    if (win) {
      win.document.write(html);
      win.print();
    }
  };

  const printInvoice = (
    product: IProduct,
    quantity: number,
    cliente: IClient
  ) => {
    const price = parseFloat(product.price || "0");
    const subtotal = price * quantity;
    const iva = subtotal * 0.14;
    const total = subtotal + iva;
    const invoiceNumber = getNextInvoiceNumber();

    const nomeClient = cliente.name;

    const content = `
      <html>
        <head>
          <title>Fatura - Judy Farma</title>
           <style>
            body {
              font-family: Arial, sans-serif;
              font-size: 10px;
              padding: 10px;
              margin:auto;
              text-align:center;
              background-color:red;
            }
            .center {
              text-align: center;
              margin-bottom: 10px;
            }
            .line {
              border-top: 1px dashed #000;
              margin: 5px 0;
            }
            .table {
              width: 100%;
              border-colapse:colapsed;
            }
            .table td {
              padding: 2px 0;
            }
          </style>
        </head>
        <body>
          <div class="center">
          <strong>JUDY FARMA</strong><br>
          <small>Luanda - Angola</small> <br>
          <small>Telefone: +244 931 441 242</small><br>
          <div class="line"></div>
          <div>
          <strong>Cliente:${nomeClient}</strong>
          <strong>Fatura Nº: ${invoiceNumber}</strong><br>
          <strong>Data:</strong> ${new Date().toLocaleDateString("pt-AO")}
          </div>
          <div class="line"></div>
          <table class="table">
            <tr><td>Produto:</td><td>${product.name_product}</td></tr>
            <tr><td>Preço:</td><td>${price.toFixed(2)} Kz</td></tr>
            <tr><td>Quantidade:</td><td>${quantity}</td></tr>
            <tr><td>Subtotal:</td><td>${subtotal.toFixed(2)} Kz</td></tr>
            <tr><td>IVA (14%):</td><td>${iva.toFixed(2)} Kz</td></tr>
            <tr><td><strong>Total:</strong></td><td><strong>${total.toFixed(
              2
            )} Kz</strong></td></tr>
          </table>
           <div class="line"></div>
          <div class="center">
            Obrigado pela preferência!<br/>
            Volte sempre!
          </div>
        </body>
      </html>`;

    const printWindow = window.open("", "_blank", "width=800,height=600");
    if (!printWindow?.document.open()) {
      console.log(window.close());
      return window.close();
    } else {
      if (printWindow) {
        printWindow.document.open();
        printWindow.document.write(content);
        printWindow.document.close();
        printWindow.focus();
        printWindow.print();
      }
    }
  };

  if (products?.length === 0 || products === undefined) {
    return (
      <div className="p-4 w-full">
        <p className="text-center text-sm text-red-500">
          Nenhum produto encontrado.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white w-full max-w-screen overflow-x-auto p-4 rounded-lg mb-6">
      <div className="flex   md:flex-row md:justify-between md:items-center gap-4 mb-4">
        <Input
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Pesquisar Produtos"
        />

        {isAnySwitchChecked && (
          <Button
            className="bg-black text-white"
            onClick={() => setIsModalOpen(true)}
          >
            Vender
          </Button>
        )}
      </div>

      <div className="overflow-x-auto">
        <Table className="min-w-[800px] w-full divide-y divide-gray-200">
          <TableHeader>
            <TableRow className="text-center text-xs sm:text-sm">
              <TableHead className="py-2">Nome</TableHead>
              <TableHead className="py-2">Preço</TableHead>
              <TableHead className="py-2">Quantidade</TableHead>
              <TableHead className="py-2">Categoria</TableHead>
              <TableHead className="py-2">Criação</TableHead>
              <TableHead className="py-2">Validade</TableHead>
              <TableHead className="py-2">Estado</TableHead>
              <TableHead className="py-2">Acções</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="bg-white divide-y divide-gray-200">
            {filteredProducts?.map((e: IProduct) => {
              const checked = selectedProducts.some(
                (x) => x.id_product === e.id_product
              );
              const validateDate = new Date(e.date_validate);
              const today = new Date();
              const isExpired = validateDate < today;
              return (
                <TableRow
                  key={e.id_product}
                  className="text-center text-xs sm:text-sm"
                >
                  <TableCell className="px-2 py-1">{e.name_product}</TableCell>
                  <TableCell>{e.price + " Kz"}</TableCell>
                  <TableCell>{e.quantity}</TableCell>
                  <TableCell>{e.category || "Sem categoria"}</TableCell>
                  <TableCell>{new Date(e.created_at).toLocaleString("PT-pt")?.slice(0,10)}</TableCell>
                  <TableCell>{new Date(e.date_validate).toLocaleString("PT-pt")?.slice(0,10)}</TableCell>
                  <TableCell>
                    <span
                      className={cn(
                        "px-2 py-1 rounded-md text-xs",
                        isExpired
                          ? "border border-red-500 text-red-600"
                          : "border border-yellow-600 text-yellow-600"
                      )}
                    >
                      {isExpired ? "Expirou" : "A Prazo"}
                    </span>
                  </TableCell>
                  <TableCell className="flex justify-center items-center space-x-2 py-2">
                    {isExpired ? (
                      <button
                        onClick={() => deleteProduct(e.id_product)}
                        className="border border-red-100 p-2 rounded-md hover:bg-red-200"
                      >
                        <Trash2Icon className="text-red-900 size-4" />
                      </button>
                    ) : (
                      <>
                        <Switch
                          checked={checked}
                          onCheckedChange={(checked) =>
                            toggleProduct(e, checked)
                          }
                        />
                      </>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {isModalOpen && (
        <section className="fixed inset-0 z-50 bg-black/50 flex justify-center items-center p-4">
          <div className="bg-white w-full max-w-md rounded-lg p-4 space-y-3 shadow-lg">
            <h2 className="text-center text-lg font-semibold">
              Detalhe da Venda
            </h2>
            <label htmlFor="" className="text-gray-800 text-sm">
              Cliente
            </label>
            <Select
              onValueChange={(value) => {
                const product = methodPayment.find(
                  (p: IProduct) => p.name_product === value
                );
                if (product) setSelectedProduct(product);
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione um método de pagamento" />
              </SelectTrigger>
              {methodPayment.map((p: IProduct) => (
                <SelectContent>
                  <SelectItem key={p.id_product} value={p.name_product ?? ""}>
                    {p.methodPayment}
                  </SelectItem>
                </SelectContent>
              ))}
            </Select>

            <label htmlFor="method" className="text-gray-800 text-sm">
              Cliente
            </label>
            <Select
              onValueChange={(value) => {
                const client = clients.find((c: IClient) => c.name === value);
                if (client) setSelectedClient(client);
              }}
            >
              <SelectTrigger id="method">
                <SelectValue placeholder="Selecione um Cliente" />
              </SelectTrigger>
              <SelectContent>
                {clients.map((client: IClient) => (
                  <SelectItem key={client.id} value={client.name}>
                    {client.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedProducts.map((p: IProduct) => (
              <div key={p.id_product} className="space-y-2">
                <label htmlFor="name" className="text-gray-800 text-sm">
                  Nome do Produto :
                </label>
                <span className="text-gray-800 text-sm font-semibold">
                  {"  "}
                  {p.name_product}
                </span>
                <br />
                <label htmlFor="quantity" className="text-gray-800 text-sm">
                  Quantidade Existente :
                </label>

                <span>{p.quantity}</span>
                <br />
                <label htmlFor="quantity" className="text-gray-800 text-sm">
                  Quantidade a Vender
                </label>
                <Input
                  type="number"
                  min={1}
                  max={Number(p.quantity)}
                  value={saleQuantities[p.id_product] ?? 1}
                  className="border border-gray-500"
                  onChange={(e) =>
                    handleQuantityChange(p.id_product, Number(e.target.value))
                  }
                />

                <hr />
                <p className="text-gray-400 text-xs">
                  * Toda venda que é feita, é retirada 14% de IVA!
                </p>
              </div>
            ))}

            <div className="flex gap-2 justify-end mt-4">
              <Button
                variant={"secondary"}
                onClick={() => setIsModalOpen(false)}
                className="text-xs"
              >
                Cancelar
              </Button>

              <Button
                className="bg-teal-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-2 py-1 rounded-md text-xs"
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
                  printInvoiceAll();
                  handleSell(selectedProducts[0]);
                }}
              >
                Confirmar
              </Button>
            </div>
          </div>
        </section>
      )}

      {isPrinting && pendingSale && (
        <div className="fixed inset-0 z-50 bg-black/50 flex justify-center items-center">
          <div className="bg-white p-4 rounded-lg shadow-lg">
            <h2 className="text-center text-sm">Imprimir Fatura</h2>
            <p className="text-center text-sm">Deseja imprimir a fatura?</p>
            <div className="mt-2 flex justify-center items-center space-x-2">
              <button
                onClick={async () => {
                  printInvoice(
                    pendingSale.product,
                    pendingSale.quantity,
                    pendingSale.cliente
                  );
                  await handleSellProduct(
                    pendingSale.product,
                    pendingSale.quantity,
                    pendingSale.cliente
                  );
                  setPendingSale(null);
                  setIsPrinting(true);
                }}
                className="bg-teal-600 text-white px-4 py-2 rounded-md"
              >
                Imprimir
              </button>

              <button
                onClick={async () => {
                  await handleSellProduct(
                    pendingSale.product,
                    pendingSale.quantity,
                    pendingSale.cliente
                  );
                  setPendingSale(null);
                  setIsPrinting(false);
                }}
                className="bg-gray-300 text-gray-800 px-4 py-2 rounded-md"
              >
                Não
              </button>

              <button
                className="bg-red-500 text-white px-4 py-2 rounded-md"
                onClick={() => {
                  setPendingSale(null);
                  setIsPrinting(false);
                }}
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white p-4 rounded max-w-lg w-full space-y-4">
            <h2>Detalhes da venda</h2>
            {selectedProducts.map((p) => (
              <div key={p.id_product} className="flex gap-4">
                <span>{p.name_product}</span>
                <Input
                  type="number"
                  value={saleQuantities[p.id_product] ?? 1}
                  onChange={(e) =>
                    handleQuantityChange(p.id_product, Number(e.target.value))
                  }
                  min={1}
                  max={Number(p.quantity)}
                />
                <span>disponível: {p.quantity}</span>
              </div>
            ))}
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
                Cancelar
              </Button>
              <Button
                onClick={() => {
                  const invalid = selectedProducts.some((p) => {
                    const qty = saleQuantities[p.id_product] || 0;
                    const available = Number(p.quantity);
                    return qty < 1 || qty > available;
                  });

                  if (invalid) {
                    toast.error("Quantidade inválida ou insuficiente!");
                    return;
                  }

                  printInvoiceAll();
                  handleSell(selectedProducts[0]);
                }}
              >
                Confirmar
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
