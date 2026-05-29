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
  DollarSign,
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
  ChevronsUpDown,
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
} from "lucide-react";
import { useState } from "react";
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
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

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

interface DividaForm {
  client_id: string;
  price: number;
  product_id?: string;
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

export const Clientes = () => {
  const queryClient = useQueryClient();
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
  const [openProduto, setOpenProduto] = useState(false);
  const [produtoSelecionado, setProdutoSelecionado] = useState("");
  const [selectedDivida, setSelectedDivida] = useState<Divida | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
    setValue,
  } = useForm<ClientForm>();

  const {
    register: registerDivida,
    handleSubmit: handleSubmitDivida,
    reset: resetDivida,
    setValue: setValueDivida,
    watch: watchDivida,
    formState: { errors: errorsDivida },
  } = useForm<DividaForm>({
    defaultValues: { price: 0, client_id: "" },
  });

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

  const comDividas = localClients.filter((c: Client) =>
    localDividas?.some((d: Divida) => d.client_id === c.id_client && d.approval === "NAO_PAGAS"),
  );

  const createDividaMutation = useMutation({
    mutationFn: async (data: DividaForm) => {
      const dividaPayload = {
        id_divida: crypto.randomUUID(),
        client_id: data.client_id,
        product_id: data.product_id || crypto.randomUUID(),
        price: data.price.toString(),
        date: new Date().toISOString(),
        approval: "NAO_PAGAS" as const,
      };
      return await dividaRoutes.createDivida(dividaPayload as any);
    },
    onSuccess: () => {
      toast.success("Dívida cadastrada com sucesso!");
      queryClient.invalidateQueries({ queryKey: ["dividas"] });
      queryClient.invalidateQueries({ queryKey: ["localClients"] });
      resetDivida();
      setIsAddDividaModal(false);
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.error || "Erro ao cadastrar dívida");
    },
  });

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

  const onSubmitDivida = async (data: DividaForm) => {
    await createDividaMutation.mutateAsync(data);
  };

  const handleDelete = async (id: string) => {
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
        <style>body{font-family:Arial;padding:20px}.header{text-align:center;margin-bottom:30px}.content{margin:20px 0}.footer{text-align:center;margin-top:30px;font-size:12px;color:#666}table{width:100%;border-collapse:collapse}td{padding:8px}</style></head>
        <body><div class="header"><h2>Comprovante de Dívida</h2><p>ID: ${divida.id_divida}</p></div>
        <div class="content"><table>
        <tr><td><strong>Cliente:</strong></td><td>${selectedClient?.name}</td></tr>
        <tr><td><strong>Produto:</strong></td><td>${divida.product_name || "N/A"}</td></tr>
        <tr><td><strong>Quantidade:</strong></td><td>${divida.quantity || 1}</td></tr>
        <tr><td><strong>Valor:</strong></td><td>${new Intl.NumberFormat("pt-AO",{style:"currency",currency:"AOA"}).format(Number(divida.price)||0)}</td></tr>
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

  const filteredClients = localClients?.filter(
    (client) =>
      client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.telefone?.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const getStatusBadge = (approval: string) => {
    if (approval === "PAGAS") {
      return <Badge className="bg-green-100 text-green-700 border-0"><CheckCircle2 className="w-3 h-3 mr-1" />Pago</Badge>;
    }
    return <Badge className="bg-red-100 text-red-700 border-0"><XCircle className="w-3 h-3 mr-1" />Não Pago</Badge>;
  };

  const getInitials = (name: string) =>
    name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoaderCircle className="h-8 w-8 animate-spin text-violet-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
            Clientes
          </h1>
          <p className="text-sm text-gray-600 mt-1">Gerencie seus clientes e suas dívidas</p>
        </div>
        <div className="flex items-center gap-3">
          {/* Toggle View */}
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
          <Button onClick={() => setIsAddDividaModal(true)} className="bg-gradient-to-r from-black to-gray-800 hover:from-black hover:to-gray-700 text-white shadow-lg">
            <PanelTopInactiveIcon className="w-4 h-4 mr-2" />Dívida
          </Button>
          <Button onClick={() => setIsModalOpen(true)} className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white shadow-lg shadow-violet-200">
            <UserPlus className="w-4 h-4 mr-2" />Novo Cliente
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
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
              <div><p className="text-xs text-gray-600">Com Telefone</p><p className="text-2xl font-bold text-blue-700">{localClients?.filter((c) => c.telefone && c.telefone !== "0").length || 0}</p></div>
              <div className="p-2 bg-blue-100 rounded-lg"><Phone className="w-5 h-5 text-blue-600" /></div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input placeholder="Pesquisar clientes por nome ou telefone..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10 border-0 shadow-sm bg-white focus-visible:ring-violet-500" />
      </div>

      {/* ========== VISUALIZAÇÃO EM GRELHA ========== */}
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
                    {/* Header com gradiente */}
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
                    {/* Avatar */}
                    <div className="absolute top-16 left-1/2 transform -translate-x-1/2">
                      <div className={`w-16 h-16 rounded-2xl border-4 border-white shadow-lg flex items-center justify-center text-xl font-bold text-white ${temDivida ? "bg-red-500" : "bg-violet-600"}`}>
                        {getInitials(client.name)}
                      </div>
                    </div>
                    {/* Conteúdo */}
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
                      {/* Ações */}
                      <div className="flex items-center justify-center gap-1 mt-3 pt-3 border-t border-gray-100 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        <Button onClick={() => handleEdit(client)} className="h-7 w-7 bg-transparent hover:bg-yellow-100 shadow-none p-0" title="Editar">
                          <PencilIcon className="w-3.5 h-3.5 text-yellow-600" />
                        </Button>
                        <Button onClick={() => setClientToDelete(client.id_client)} className="h-7 w-7 bg-transparent hover:bg-red-100 shadow-none p-0" title="Eliminar">
                          <Trash2Icon className="w-3.5 h-3.5 text-red-600" />
                        </Button>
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

      {/* ========== VISUALIZAÇÃO EM TABELA ========== */}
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
                          <div className={`h-8 w-8 rounded-full flex items-center justify-center text-white text-xs font-medium ${client.dividas?.some((d: any) => d.approval === "NAO_PAGAS") ? "bg-red-500" : "bg-gradient-to-br from-violet-500 to-purple-500"}`}>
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
                          <Button className="h-8 w-8 bg-transparent hover:bg-yellow-100 shadow-none p-0" onClick={() => handleEdit(client)} title="Editar"><PencilIcon className="w-4 h-4 text-yellow-600" /></Button>
                          <Button className="h-8 w-8 bg-transparent hover:bg-red-100 shadow-none p-0" onClick={() => setClientToDelete(client.id_client)} title="Eliminar"><Trash2Icon className="w-4 h-4 text-red-600" /></Button>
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

      {/* Modal de Cadastro de Cliente */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <Card className="w-full max-w-md">
            <CardHeader className="bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-t-xl">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2"><UserPlus className="w-5 h-5" />Cadastrar Cliente</CardTitle>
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

      {/* Modal de Cadastro de Dívida */}
      {isAddDividaModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <Card className="w-full max-w-md">
            <CardHeader className="bg-gradient-to-r from-black to-gray-600 text-white rounded-t-xl">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2"><UserPlus className="w-5 h-5" />Cadastrar Dívidas</CardTitle>
                <Button variant="ghost" size="sm" onClick={() => { setIsAddDividaModal(false); resetDivida(); setProdutoSelecionado(""); }} className="text-white hover:bg-white/20"><X className="w-4 h-4" /></Button>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <form onSubmit={handleSubmitDivida(onSubmitDivida)} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 flex items-center gap-2"><User className="w-4 h-4 text-black" />Clientes <span className="text-red-500">*</span></label>
                  <Select onValueChange={(value) => setValueDivida("client_id", value)}>
                    <SelectTrigger><SelectValue placeholder="Selecione um cliente" /></SelectTrigger>
                    <SelectContent>{localClients.map((p) => <SelectItem key={p.id_client} value={p.id_client}>{p.name}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 flex items-center gap-2"><Package className="w-4 h-4 text-black" />Produto <span className="text-red-500">*</span></label>
                  <Popover open={openProduto} onOpenChange={setOpenProduto}>
                    <PopoverTrigger asChild>
                      <Button variant="outline" role="combobox" className="w-full justify-between">
                        {produtoSelecionado ? localProducts.find((p: any) => p.id_product === produtoSelecionado)?.name_product : "Selecione um produto"}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-full p-0">
                      <Command>
                        <CommandInput placeholder="Buscar produto..." />
                        <CommandList>
                          <CommandEmpty>Nenhum produto encontrado.</CommandEmpty>
                          <CommandGroup>
                            {localProducts.map((product: any) => (
                              <CommandItem key={product.id_product} value={product.name_product} onSelect={(currentValue: any) => {
                                const selected = localProducts.find((p: any) => p.name_product === currentValue);
                                if (selected) { setProdutoSelecionado(selected.id_product); setValueDivida("product_id", selected.id_product); setValueDivida("price", selected.price || 0); }
                                setOpenProduto(false);
                              }}>
                                <Check className={cn("mr-2 h-4 w-4", produtoSelecionado === product.id_product ? "opacity-100" : "opacity-0")} />
                                <div className="flex flex-col"><span>{product.name_product}</span><span className="text-xs text-gray-500">Preço: Kz {(product.price || 0).toLocaleString()}</span></div>
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 flex items-center gap-2"><DollarSign className="w-4 h-4 text-black" />Preço (AOA) <span className="text-red-500">*</span></label>
                  <Input {...registerDivida("price", { required: "Preço é obrigatório", valueAsNumber: true, min: { value: 0.01, message: "Preço deve ser positivo" } })} type="number" step="0.01" min="0.01" placeholder="Digite o preço" className="focus-visible:ring-black" value={watchDivida("price") || ""} onChange={(e) => { const value = parseFloat(e.target.value); setValueDivida("price", isNaN(value) ? 0 : value); }} />
                  {errorsDivida.price && <p className="text-xs text-red-500">{errorsDivida.price.message}</p>}
                </div>
                <div className="flex justify-end gap-2 pt-4">
                  <Button type="button" variant="outline" onClick={() => { setIsAddDividaModal(false); resetDivida(); setProdutoSelecionado(""); }}>Cancelar</Button>
                  <Button type="submit" className="bg-gradient-to-r from-black to-gray-600 hover:from-black hover:to-gray-700" disabled={createDividaMutation.isPending}>
                    {createDividaMutation.isPending ? "Cadastrando..." : "Cadastrar"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Modal de Dívidas do Cliente */}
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
                            <Button type="button" variant="ghost" size="sm" onClick={() => handleDeleteDivida(divida.id_divida)} className="text-red-600 hover:bg-red-50"><Trash2Icon className="w-4 h-4" /></Button>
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

      {/* Modal de Detalhes da Dívida */}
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

      {/* Modal de Edição */}
      {isEditModalOpen && (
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

      {/* Modal de Confirmação de Eliminação */}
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