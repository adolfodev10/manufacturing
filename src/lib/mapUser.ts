import type { User } from "./types";

export const mapUser = (apiUser: any): User => ({
  id_user: apiUser.id_user,
  name: apiUser.name,
  email: apiUser.email,
  phone_number: apiUser.phone_number ?? null,
  born: apiUser.born ?? null,
  role: apiUser.role,
  avatar: apiUser.avatar ?? null,
  must_change_password: apiUser.must_change_password ?? false,
  user_status: apiUser.user_status ?? "ACTIVO",
});