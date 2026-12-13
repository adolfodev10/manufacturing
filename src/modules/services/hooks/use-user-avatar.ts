import { useAuthStore } from "@/modules/services/store/auth-store";

export function useUserAvatar() {
  const user = useAuthStore((s) => s.user);
  return {
    avatarUrl: user?.avatar ?? null,
    userId: user?.id_user ?? "",
  }
}
