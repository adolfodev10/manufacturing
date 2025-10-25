interface IClient {
    id?: string;
    id_client?: string;
    name: string;
    telefone?: string;
    nif?: string;
}

interface ClientForm {
  name: string;
  telefone?: string;
}

type Client = {
  id_client: string;
  name: string;
  telefone: string;
}