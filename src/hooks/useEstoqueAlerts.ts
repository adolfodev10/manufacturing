import { useQuery } from "@tanstack/react-query";
import { api } from "@/modules/services/api/axios";

export const useEstoqueAlerts = (enabled = true) => {
  return useQuery({
    queryKey: ["estoque-alerts"],
    queryFn: async () => {
      const response = await api.get("/notifications/estoque-alerts");
      return response.data?.alerts || { produtos: [], materiasPrimas: [], total: 0 };
    },
    refetchInterval: 60000, // Atualiza a cada 1 minuto
    enabled,
  });
};