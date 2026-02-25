import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { clientRoutes } from "@/modules/services/api/clients";
import { invoiceRoutes } from "@/modules/services/api/invoices";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { EyeIcon, PencilIcon, PlusCircle, Trash2Icon, X } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

interface Client {
  id_client: string;
  name: string;
  telefone: string;
}

interface ClientForm {
  name: string;
  telefone?: string;
}

interface Invoice {
  id_invoice: string;
  price: string;
  date: string;
  approval: 'PAGAS' | 'NAO_PAGAS';
  client_id: string;
}

export const Clientes = () => {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isModalInvoiceOpen, setIsModalInvoiceOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [clientInvoices, setClientInvoices] = useState<Invoice[]>([]);
  const [isLoadingInvoices, setIsLoadingInvoices] = useState(false);

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [clientToEdit, setClientToEdit] = useState<Client | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
    setValue,
  } = useForm<ClientForm>();

  const { data: localClients = [] } = useQuery<Client[]>({
    queryKey: ["localClients"],
    queryFn: async () => {
      const response = await clientRoutes.getAll();
      return response;
    },
    refetchInterval: 3000,
  });

  const createMutation = useMutation({
    mutationFn: async (data: ClientForm) => {
      const clientPayload: IClient = {
        name: data.name,
        ...(data.telefone?.trim() && { telefone: data.telefone.trim() }),
      };
      const response = await clientRoutes.createClient(clientPayload as any);
      return response;
    },
    onSuccess: () => {
      toast.success("Cliente cadastrado com sucesso!");
      queryClient.invalidateQueries({ queryKey: ["localClients"] });
      reset();
      setIsModalOpen(false);
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.error || "Erro ao cadastrar cliente";
      toast.error(errorMessage);
      console.error("Erro detalhado: ", error?.response?.data || error);
    },
  });

  const editMutation = useMutation({
    mutationFn: async (data: {id: string, client: ClientForm}) => {
      const clientPayload = {
        name: data.client.name,
        ...(data.client.telefone?.trim() && { telefone: data.client.telefone.trim() }),
      };
      return await clientRoutes.updateClient(data.id, clientPayload);
    },
    onSuccess: async () => {
      toast.success("Cliente atualizado com sucesso!");
      queryClient.invalidateQueries({ queryKey: ["localClients"] });
      setIsEditModalOpen(false);
      setClientToEdit(null);
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.error || "Erro ao atualizar cliente";
      toast.error(errorMessage);
      console.error("Erro detalhado: ", error?.response?.data || error);
    },
  });

  const onSubmit = async (data: ClientForm) => {
    if(isEditModalOpen && clientToEdit) {
      await editMutation.mutateAsync({ id: clientToEdit.id_client, client: data });
    } else {
      await createMutation.mutateAsync(data);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await clientRoutes.deleteClient(id);
      toast.success("Cliente eliminado com sucesso!");
      queryClient.invalidateQueries();
    } catch {
      toast.error("Erro ao eliminar cliente!");
    }
  };

  const handleDeleteInvoice = async (id: string) => {
    try {
      await invoiceRoutes.delete(id);
      toast.success("Dívida eliminada com sucesso!");
      // Se o modal estiver aberto, atualiza a lista de dívidas do cliente
      if (selectedClient) {
        await loadClientInvoices(selectedClient.id_client);
      }
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
    } catch (error: any) {
      const errorMessage = error?.response?.data?.error || "Erro ao eliminar dívida";
      console.error("Erro detalhado: ", error?.response?.data || error);
      toast.error(errorMessage);
    }
  };

  // Função para alternar o estado da dívida (PAGAS/NAO_PAGAS)
  const handleToggleApproval = async (invoice: Invoice) => {
    try {
      // Determina o novo estado com base no estado atual
      const newApproval = invoice.approval === 'PAGAS' ? 'NAO_PAGAS' : 'PAGAS';
      
      // Atualiza a dívida com o novo estado
      const updatedInvoice = await invoiceRoutes.update(invoice.id_invoice, {
        ...invoice,
        approval: newApproval,
      });

      // Atualiza a lista local de dívidas
      setClientInvoices(prevInvoices => 
        prevInvoices.map(inv => 
          inv.id_invoice === invoice.id_invoice 
            ? updatedInvoice
            : inv
        )
      );

      toast.success(`Dívida marcada como ${newApproval === 'PAGAS' ? 'Paga' : 'Não Paga'}`);
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
    } catch (error) {
      console.error("Erro ao atualizar estado da dívida:", error);
      toast.error("Erro ao atualizar estado da dívida");
    }
  };

  const handleEdit = (client: Client) => {
    setClientToEdit(client);
    setValue("name", client.name);
    setValue("telefone", client.telefone || "");
    setIsEditModalOpen(true);
  };

  // Função para carregar as dívidas do cliente
  const loadClientInvoices = async (clientId: string) => {
    setIsLoadingInvoices(true);
    try {
      const response = await invoiceRoutes.getById(clientId);
      // Verifica se a resposta é um array ou se tem uma propriedade invoices
      const invoices = Array.isArray(response) ? response : response.invoices || [];
      setClientInvoices(invoices);
    } catch (error) {
      setClientInvoices([]);
      if(error && (error as any)?.response?.status === 404) {
        toast.info("Nenhuma dívida encontrada para este cliente");
      } else {
      toast.info("Erro ao carregar dívidas do cliente");
      }
    } finally {
      setIsLoadingInvoices(false);
    }
  };

  // Função para abrir o modal de dívidas do cliente específico
  const handleViewInvoices = async (client: Client) => {
    setSelectedClient(client);
    await loadClientInvoices(client.id_client);
    setIsModalInvoiceOpen(true);
  };

  const handleSaveEdit = useMutation({
    mutationFn: async (client: Client) => {
      const { id_client, ...data } = client;
      return await clientRoutes.updateClient(id_client, data);
    },
    onSuccess: async () => {
      toast.success("Cliente editado com sucesso!");
      await queryClient.invalidateQueries();
      setIsEditModalOpen(false);
    },
    onError: (error) => {
      console.error("Erro: ", error);
      toast.error("Erro ao editar Cliente");
    },
  });

  return (
    <>
      <header>
        <Button
          className="bg-black text-white font-thin flex items-center gap-2"
          onClick={() => setIsModalOpen(true)}
        >
          <PlusCircle className="size-4" />
          Cadastrar
        </Button>
      </header>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white w-full max-w-md rounded-lg shadow-xl relative px-6 py-8">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-3 right-3 text-gray-500 hover:text-black"
            >
              <X className="h-5 w-5" />
            </button>
            <h2 className="text-center text-lg font-semibold mb-6">
              Cadastrar Cliente
            </h2>
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="flex flex-col gap-4"
            >
              <input
                {...register("name", { required: "Nome é obrigatório" })}
                type="text"
                placeholder="Nome"
                className="p-2 border text-sm border-gray-300 rounded-md outline-none w-full"
              />
              {errors.name && (
                <span className="text-red-500">{errors.name.message}</span>
              )}
              <input
                {...register("telefone")}
                type="tel"
                placeholder="Telefone (Opcional)"
                className="p-2 border text-sm border-gray-300 rounded-md outline-none w-full"
              />
              <Button
                type="submit"
                className="bg-teal-500 hover:bg-teal-700 transition-colors text-white py-2 rounded-md mt-2 cursor-pointer"
              >
                {createMutation.isPending ? "Cadastrando..." : "Cadastrar"}
              </Button>
            </form>
          </div>
        </div>
      )}

      <div className="p-5 mt-3 w-full max-w-4xl mx-auto rounded-md">
        <div className="p-4 rounded-md">
          <div className="overflow-x-auto">
            {localClients?.length === 0 ? (
              <p className="text-center text-gray-600">
                Nenhum cliente cadastrado.
              </p>
            ) : (
              <table className="min-w-full divide-y divide-gray-200">
                <thead>
                  <tr>
                    <th className="text-center py-2 text-xs font-medium text-gray-500 tracking-wider">
                      Nome
                    </th>
                    <th className="text-center py-2 text-xs font-medium text-gray-500 tracking-wider">
                      Telefone
                    </th>
                    <th className="text-center py-2 text-xs font-medium text-gray-500 tracking-wider">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y items-center text-center divide-gray-200">
                  {localClients?.map((client: Client, index: any) => {
                    return (
                      <TableRow key={client.id_client || index}>
                        <TableCell className="px-3 whitespace-nowrap text-sm font-medium text-gray-900">
                          {client.name}
                        </TableCell>
                        <TableCell className="px-3 whitespace-nowrap text-sm text-gray-500">
                          {client.telefone !== "0" && client.telefone !== ""
                            ? client.telefone
                            : "Não tem telefone"}
                        </TableCell>
                        <TableCell className="flex m-auto py-2 text-center justify-center items-center space-x-2">
                          <Button
                            className="border-yellow-500 bg-transparent border w-2 shadow-none text-sm"
                            onClick={() => handleEdit(client)}
                            title="Editar"
                          >
                            <PencilIcon className="size-2 text-yellow-500" />
                          </Button>
                          <Button
                            type="button"
                            className="border border-red-500 bg-transparent w-2 shadow-none text-sm"
                            onClick={() => handleDelete(client.id_client)}
                            title="Eliminar"
                          >
                            <Trash2Icon className="size-2 text-red-500" />
                          </Button>
                          <Button
                            type="button"
                            className="border border-blue-500 bg-transparent w-2 shadow-none text-sm"
                            onClick={() => handleViewInvoices(client)}
                            title="Ver Histórico de Compras"
                          >
                            <EyeIcon className="size-2 text-blue-500" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </tbody>
              </table>
            )}

            {isModalInvoiceOpen && selectedClient && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-500 bg-opacity-50">
                <div className="bg-white w-full p-6 rounded-lg shadow-lg max-w-md max-h-[80vh] overflow-y-auto">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg font-semibold">
                      Dívidas de {selectedClient.name}
                    </h2>
                    <button onClick={() => setIsModalInvoiceOpen(false)}>
                      <X className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="flex flex-col gap-2">
                    {isLoadingInvoices ? (
                      <div className="text-center py-4">
                        <p className="text-gray-500">Carregando dívidas...</p>
                      </div>
                    ) : (
                      <Table className="w-full divide-y divide-gray-200">
                        <TableHeader>
                          <TableRow>
                            <TableHead className="text-center py-2 text-xs font-medium text-gray-500 tracking-wider">
                              Preço
                            </TableHead>
                            <TableHead className="text-center py-2 text-xs font-medium text-gray-500 tracking-wider">
                              Data da Dívida
                            </TableHead>
                            <TableHead className="text-center py-2 text-xs font-medium text-gray-500 tracking-wider">
                              Estado
                            </TableHead>
                            <TableHead className="text-center py-2 text-xs font-medium text-gray-500 tracking-wider">
                              Ações
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody className="divide-y items-center text-center divide-gray-200">
                          {clientInvoices.length === 0 ? (
                            <TableRow>
                              <TableCell colSpan={4} className="text-center py-4 text-gray-500">
                                Nenhuma dívida encontrada para este cliente
                              </TableCell>
                            </TableRow>
                          ) : (
                            clientInvoices.map((invoice: Invoice, index: any) => {
                              return (
                                <TableRow key={invoice.id_invoice || index}>
                                  <TableCell className="px-3 text-sm text-gray-500">
                                    {new Intl.NumberFormat('pt-AO', { 
                                      style: 'currency', 
                                      currency: 'AOA' 
                                    }).format(Number(invoice.price) || 0)}
                                  </TableCell>
                                  <TableCell className="px-3 text-sm text-gray-500">
                                    {new Date(invoice.date).toLocaleDateString('pt-PT')}
                                  </TableCell>
                                  <TableCell className="px-3 text-sm text-gray-500">
                                    <span className={`px-2 py-1 rounded-full text-xs ${
                                      invoice.approval === 'PAGAS' 
                                        ? 'bg-green-100 text-green-800' 
                                        : invoice.approval === 'NAO_PAGAS'
                                        ? 'bg-red-100 text-red-800'
                                        : 'bg-yellow-100 text-yellow-800'
                                    }`}>
                                      {invoice.approval === 'PAGAS' ? 'Pago' : 'Não Pago'}
                                    </span>
                                  </TableCell>
                                  <TableCell className="flex m-auto gap-4 py-2 text-center justify-center items-center space-x-2">
                                    <Switch
                                      checked={invoice.approval === 'PAGAS'}
                                      onCheckedChange={() => handleToggleApproval(invoice)}
                                      className={invoice.approval === 'PAGAS' ? 'bg-green-500' : 'bg-red-500'}
                                    />
                                    <Button
                                      type="button"
                                      className="border border-red-500 bg-transparent w-2 shadow-none text-sm"
                                      onClick={() => handleDeleteInvoice(invoice.id_invoice)}
                                      title="Eliminar"
                                    >
                                      <Trash2Icon className="size-2 text-red-500" />
                                    </Button>
                                  </TableCell>
                                </TableRow>
                              );
                            })
                          )}
                        </TableBody>
                      </Table>
                    )}
                  </div>
                </div>
              </div>
            )}

            {isEditModalOpen && (
              <div className="fixed inset-0 flex items-center justify-center bg-gray-500 bg-opacity-50">
                <div className="bg-white p-6 rounded-lg shadow-lg w-11/12 max-w-md">
                  <h2 className="text-lg font-semibold mb-4">Editar Cliente</h2>
                  <form onSubmit={handleSubmit(onSubmit)}>
                    <div className="mb-4">
                      <label
                        htmlFor="editName"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Nome
                      </label>
                      <Input
                        id="editName"
                        {...register("name")}
                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                      />
                      {errors.name && (
                        <p className="text-red-500 text-sm">
                          {errors.name.message}
                        </p>
                      )}
                    </div>
                    <div className="mb-4">
                      <label
                        htmlFor="editTelefone"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Telefone
                      </label>
                      <Input
                        id="editTelefone"
                        type="text"
                        {...register("telefone")}
                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                      />
                      {errors.telefone && (
                        <p className="text-red-500 text-sm">
                          {errors.telefone.message}
                        </p>
                      )}
                    </div>
                    <div className="flex justify-end space-x-2">
                      <Button
                        type="button"
                        onClick={() => setIsEditModalOpen(false)}
                        className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-gray-500 hover:bg-gray-600"
                      >
                        Cancelar
                      </Button>
                      <Button
                        type="submit"
                        className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-500 hover:bg-blue-600"
                      >
                        {handleSaveEdit.isPending ? "Salvando..." : "Salvar"}
                      </Button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};