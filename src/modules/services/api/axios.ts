import axios from "axios";
// import Cookies from "js-cookie";


const apiUrl = "https://manufaturing-backend.onrender.com"; 
// const localUrl = import.meta.env.VITE_API_URL;


const getToken = (): string | null => {
    let token = localStorage.getItem("manufacturing-token");
    if (!token) {
        token = localStorage.getItem("manufacturing-token");
    }
    if (!token) {
        const cookies = document.cookie.split(";");
        for (const cookie of cookies) {
            const [name, value] = cookie.trim().split("=");
            if (name === "manufacturing-token") {
                token = decodeURIComponent(value);
                break;
            }
        }
    }


    if (token) {
        if (token.split(".").length === 3) {
            return token;
        }
        else {
            return null;
        }
    }
    return null;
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

// Interceptor para adicionar o token em todas as requisições
api.interceptors.request.use((config) => {
    const token = getToken();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    else {
        const isProtectedRoute = config.url?.startsWith("/produtos") &&
            ["POST", "PUT", "DELETE", "PATCH"].includes(config.method?.toUpperCase() || "");

        if (isProtectedRoute) {
            console.error("Tentando acessar rota protegida sem token válido!");
        }
    }

    if (config.data instanceof FormData) {
        delete config.headers["Content-Type"];
    }
    return config;
}, (error) => {
    console.error("Erro no interceptor de requisição:", error);
    return Promise.reject(error);
});


export const verifyToken = () => {
    const token = getToken();
    if (!token) {
        return null;
    }

    try {
        const parts = token.split(".");
        if (parts.length !== 3) {
            return null;
        }
        const payload = JSON.parse(atob(parts[1]));
        const isExpired = Date.now() >= payload.exp * 1000;

        return {
            token,
            payload,
            isExpired,
        };
    }
    catch (error) {
        return null;
    }
};

// Interceptor para tratar erros de autenticação
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Token expirado ou inválido - redirecionar para login
            localStorage.removeItem("token");
            localStorage.removeItem("manufacturing-token");
            localStorage.removeItem("manufacturing-role");
            // window.location.href = "/auth/login";
        }
        return Promise.reject(error);
    }
);