import { useEffect, useState } from "react";
import { useAuthStore } from "@/modules/services/store/auth-store";

const STORAGE_KEY = (id: string) => `profile-${id}`;

export function useUserAvatar() {
  const user = useAuthStore();
  const userId = user?.user?.id_user ?? "anon";

  const [avatarUrl, setAvatarUrl] = useState<string | null>(() => readAvatar(userId));

  useEffect(() => {
    setAvatarUrl(readAvatar(userId));

    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY(userId)) {
        setAvatarUrl(readAvatar(userId));
      }
    };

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