import { useAuthStore } from "@/modules/services/store/auth-store";
import { useQuery } from "@tanstack/react-query";
import { api } from "../api/axios";

export function useUserAvatar() {
  const user = useAuthStore((s) => s.user);
  const userId = user?.id_user ?? "";

  const { data, isLoading } = useQuery({
    queryKey: ["user-info", user?.id_user],
    queryFn: async () => {
      const { data } = await api.get("/auth/user-info");
      return data.user;
    },
    enabled: !!userId,
    staleTime: 1000 * 60 * 5
  });

  return {
    avatarUrl: data?.avatar ?? null,
    isLoading,
    userId,
  }
}
