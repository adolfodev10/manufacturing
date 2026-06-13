import { api } from "../api/axios";

interface WelcomeEmailData {
    to: string;
    name: string;
    password: string;
}

export async function sendWelcomeEmail(data: WelcomeEmailData): Promise<boolean> {
    try {
        console.log("Enviando requisição para backend:", data);

        const response = await api.post("/email/welcome", {
            to: data.to,
            name: data.name,
            password: data.password,
        });
           console.log("Resposta do backend:", response.data);
        return response.data.status === true;
    }
    catch (error) {
        console.error("Erro ao enviar email:", error);
        return false;
    }
}

export async function sendWelcomeEmailViaResend(data: WelcomeEmailData): Promise<boolean> {
    try {
        const response = await api.post("/email/send-email", {
            headers: {
                "Content-Type": "application/json",
                body: JSON.stringify({
                    to: data.to,
                    subject: "Bem-vindo à nossa plataforma!",
                    template: "welcome",
                    data: {
                        name: data.name,
                        password: data.password,
                        loginUrl: `${window.location.origin}/auth/login`
                    },
                }),
            }
        });
        return response.status === 200;
    } catch {
        return false;
    }
}

