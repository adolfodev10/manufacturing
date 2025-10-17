import Cookies from "js-cookie";
import { create } from "zustand";

export const useAuthStore = create<AuthState>()(
    (set) => ({
        user: Cookies.get("authManufacturing-user") ? JSON.parse(Cookies.get("authManufacturing-user")!) : null,
        token: Cookies.get("authManufacturing-token") || null,
        isAuthenticated: !!Cookies.get("authManufacturing-token"),
        login: (user, token) => {
            const expirationDate = new Date();
            expirationDate.setDate(expirationDate.getDate() + 1);

            Cookies.set("authManufacturing-token", token, { expires: expirationDate });
            Cookies.set("authManufacturing-user", JSON.stringify(user), { expires: expirationDate },);
            set({
                user,
                token,
                isAuthenticated: true,
            });
        },
        logout: () => {
            Cookies.remove("manufacturing-role");
            Cookies.remove("manufacturing-token");
            Cookies.remove("authManufacturing-token");
            Cookies.remove("authManufacturing-user");
            set({
                user: null,
                token: null,
                isAuthenticated: false,
            });
        },
    })
);