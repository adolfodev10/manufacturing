import { Button } from "@/components/ui/button";
import { api } from "@/modules/services/api/axios";
import { useAuthStore } from "@/modules/services/store/auth-store";
import { useQuery } from "@tanstack/react-query";
import { Bell } from "lucide-react";

export const Navbar = () => {
  const { user } = useAuthStore();
  const { data: notification } = useQuery({
    queryKey: ["notifications"],
    queryFn: async () => {
      const response = await api.get(`/notification/${user?.id_user}`);
      return response.data;
    },
  });

  console.log("Notificação: ", notification);
  return (
    <header className="flex w-full h-8 px-3  items-center justify-between">
      <div className="flex items-center gap-2">
        <p className="text-sm text-gray-600">{user?.name} - </p>
        <p className="text-sm ">
          {user?.role === "ADMINISTRADOR" ? "Administrador" : "Operador"}
        </p>
      </div>

      <div className="flex items-center gap-2">
          <div className="text-red-500 size-4 items-center justify-center text-center m-auto">
           <p className="relative text-xs font-bold bg-red-100 -top-3 left-11 rounded-full">
            {notification ? notification?.length : ""}
           </p>
          </div>
        <Button className="bg-transparent shadow-none">
          <Bell className="text-black" size={24} />
        </Button>
      </div>
    </header>
  );
};
