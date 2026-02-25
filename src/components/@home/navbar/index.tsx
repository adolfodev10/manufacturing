import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/modules/services/store/auth-store";
import { Bell } from "lucide-react";

export const Navbar = () => {
  const { user } = useAuthStore();
  return (
    <header className="flex w-full h-8 px-3  items-center justify-between">
      <div className="flex items-center gap-2">
        <p className="text-sm text-gray-600">{user?.name} - </p>
        <p className="text-sm ">
          {user?.role === "ADMINISTRADOR" ? "Administrador" : "Operador"}
        </p>
      </div>

      <div className="flex items-center gap-2">
        <Button className="bg-transparent shadow-none">
          <Bell className="text-black" size={24} />
        </Button>
      </div>
    </header>
  );
};
