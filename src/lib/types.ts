export type UserRole = "ADMINISTRADOR" | "OPERADOR" | "GERENTE";

export type UserStatus = "ACTIVO" | "INATIVO" | "PENDENTE";

export type User = {
  id_user: string;
  name: string;
  email: string;
  phone_number: string | null;
  born: string | null;
  role: UserRole;
  avatar: string | null;
  must_change_password: boolean;
  user_status: UserStatus;
};

// alias, se quiseres manter o nome AppUser em algum sítio
export type AppUser = User;