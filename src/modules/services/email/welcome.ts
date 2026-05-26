import { api } from "../api/axios";


interface WelcomeEmailData {
    to: string;
    name: string;
    password: string;
}


export async function sendWelcomeEmail(data: WelcomeEmailData): Promise<boolean> {

    try {
        await api.post("/email/welcome", {
            to: data.to,
            subject: "Bem-vindo à nossa plataforma!",
            html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px;">
            <h2 style="color: #333;">Bem-vindo, ${data.name}! 🎉</h2>
            <p style="color: #555;">Sua conta foi criada com sucesso no sistema.</p>
            <p style="color: #555;">
            <strong>Email:</strong> ${data.to} <br>
            <strong>Senha:</strong> ${data.password}
            </p>
            </div>
             <p style="margin-top: 20px;">
            <a href="${window.location.origin}/auth/login" style="background: #7c3aed; color: white; padding: 10px 20px; text-decoration: none; border-radius: 6px;">
              Fazer Login
            </a>
          </p>

           <p style="color: #6b7280; font-size: 12px; margin-top: 30px;">
            ⚠️ Recomendamos alterar sua senha após o primeiro acesso.
          </p>
            `
        });
        return true;
    }
    catch (error) {
        console.error("Erro ao enviar email de boas-vindas:", error);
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

