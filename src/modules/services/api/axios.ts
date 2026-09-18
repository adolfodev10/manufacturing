import axios from "axios";
import Cookies from "js-cookie";

const apiUrl = "https://manufaturing-backend.onrender.com";
// const localUrl = import.meta.env.VITE_API_URL;

const getToken = (): string | null => {
    let token = Cookies.get("authManufacturing-token") || localStorage.getItem("manufacturing-token");
    if (!token) return null;
    if (token.split(".").length !== 3) return null;
    return token;
};

export const api = axios.create({
    baseURL: apiUrl,
    // baseURL: localUrl,
    withCredentials: true,
    timeout: 60000,
    headers: {
        "Content-Type": "application/json",
    },
});

api.interceptors.request.use((config) => {
    const token = getToken();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    if (config.data instanceof FormData) {
        delete config.headers["Content-Type"];
    }
    return config;
}, (error) => Promise.reject(error),
);

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // localStorage.removeItem("token");
            localStorage.removeItem("manufacturing-token");
            localStorage.removeItem("manufacturing-role");

            Cookies.remove("authManufacturing-token");
            Cookies.remove("authManufacturing-user");

        }
        return Promise.reject(error);
    }
);