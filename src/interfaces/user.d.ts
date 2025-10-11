interface User {
    id_user: string;
    name: string;
    email: string;
    telefone: string;
    avatar: string | null;
    data_nascimento: string;
    role: "ADMINISTRADOR" | "OPERADOR";
}

interface UserAuth {
    token: string;
    user: {
        id_user: string,
        name: string,
        email: string,
        phone_number: string,
        avatar: string | null,
        born: string,
        role: "ADMINISTRADOR" | "OPERADOR",
    }
}

interface UserToCreate {
    name: string,
    email: string,
    phone_number: string,
    password: string,
    avatar?: string,
    born: Date,
    role: "ADMINISTRADOR" | "OPERADOR",
}

interface UserToEdit {
    name?: string,
    email?: string,
    password?: string,
    phone_number?: string,
    role?: "ADMINISTRADOR" | "OPERADOR",
    avatar?: string,
    born?: string,
}