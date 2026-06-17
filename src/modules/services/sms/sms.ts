// modules/services/sms/sms.ts
import { api } from "../api/axios";

interface SmsWelcomeData {
  telefone: string;
  name: string;
  email?: string;
  password: string;
}

export async function sendWelcomeSms(data: SmsWelcomeData): Promise<boolean> {
  try {

    const response = await api.post("/sms/welcome", {
      telefone: data.telefone,
      name: data.name,
      email: data.email,
      password: data.password,
    });

    if (response.data.success) {
      return true;
    }
    return false;
  } catch (error) {
    console.error("❌ Erro ao enviar SMS:", error);
    return false;
  }
}