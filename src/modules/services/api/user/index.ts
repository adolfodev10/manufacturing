import { api } from "../axios";

class UserRoutes {
    async createUser(userData: { name: string; email: string; phone_number?: string; born: Date; role: "ADMINISTRADOR" | "OPERADOR" | "GERENTE"; }) {
        const payload = {
            name: userData.name,
            email: userData.email,
            phone_number: userData.phone_number,
            born: userData.born,
            role: userData.role,
        };
        const { data } = await api.post("/user/create", payload);
        return data;
    }

    async getAllUser() {
        const { data } = await api.get("/user/getAll");
        return data
    }
    async getUserById(id: string) {
        const { data } = await api.get<User>(`/user/${id}`);
        return data;
    }

    async editUser(id: string, userData: any) {
        const { data } = await api.put(`/user/edit/${id}`, userData);
        return data;
    }
    async deleteUser(id: string) {
        const { data } = await api.delete(`/user/delete/${id}`);
        return data;
    }

    async getAllAdmin() {
        const { data } = await api.get<User[]>("/user/getAllAdmin");
        return Array.isArray(data) ? data : [];
    }

    async resendInvite(id: string) {
        const { data } = await api.post(`/user/resendInvite/${id}`);
        return data;
    }

    async updateAvatar(avatar: string) {
        const { data } = await api.patch(`/auth/avatar`, { avatar });
        return data;
    }
}
export const userRoutes = new UserRoutes();