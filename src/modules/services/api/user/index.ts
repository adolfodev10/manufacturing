import { api } from "../axios";

class UserRoutes {
    async createUser(user: UserToCreate) {
        const response = await api.post<User>("/user/create", user);

        if (response.status === 200 || response.status === 201) {
            return Array.isArray(response.data) ? response.data : []
        }

        if (response.request.status === 400) {
            return new Error(response.request.response);
        }
        return [];
    }

    async getAllUser() {
        const { data } = await api.get<User>("/user");
        return Array.isArray(data) ? data : [];
    }

    async getUserById(id: string) {
        const { data } = await api.get<User>(`/user/${id}`);
        return data;
    }

    async editUser(userId: string, user: UserToEdit) {
        const { data } = await api.put<User>(`/user/edit/${userId}`, user);
        return Array.isArray(data) ? data : [];
    }
    async deleteUser(userId: string) {
        const { data } = await api.delete<User>(`/user/delete/${userId}`);
        return Array.isArray(data) ? data : [];
    }

    async getAllAdmin() {
        const { data } = await api.get<User[]>("/user/getAllAdmin");
        return Array.isArray(data) ? data : [];
    }
}
export const userRoutes = new UserRoutes();