import { useEffect, useState } from "react";
import { useAuthStore } from "@/modules/services/store/auth-store";

const STORAGE_KEY = (id: string) => `profile-${id}`;

/**
 * Lê o avatar do utilizador a partir do localStorage
 * (onde o Perfil guarda os dados) e mantém-se sincronizado
 * entre separadores e dentro do mesmo separador.
 */
export function useUserAvatar() {
  const user = useAuthStore();
  const userId = user?.user?.id_user ?? "anon";

  const [avatarUrl, setAvatarUrl] = useState<string | null>(() => readAvatar(userId));

  useEffect(() => {
    // Re-lê quando o userId muda
    setAvatarUrl(readAvatar(userId));

    // Sincroniza entre separadores (storage event só dispara noutros tabs)
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY(userId)) {
        setAvatarUrl(readAvatar(userId));
      }
    };

    // Sincroniza no mesmo separador (o Perfil dispara este evento manualmente)
    const onCustom = (e: Event) => {
      const detail = (e as CustomEvent<{ id: string }>).detail;
      if (!detail || detail.id === userId) {
        setAvatarUrl(readAvatar(userId));
      }
    };

    window.addEventListener("storage", onStorage);
    window.addEventListener("eko:avatar-updated", onCustom as EventListener);

    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("eko:avatar-updated", onCustom as EventListener);
    };
  }, [userId]);

  return { avatarUrl, userId };
}

function readAvatar(userId: string): string | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY(userId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { avatarUrl?: string };
    return parsed?.avatarUrl ?? null;
  } catch {
    return null;
  }
}