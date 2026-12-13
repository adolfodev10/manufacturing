import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/modules/services/store/auth-store";
import { CircleUser, Settings, LogOut, Info, Database } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Link, useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useState } from "react";
import { NotificationBadge } from "@/components/notificationBadge";
import { useUserAvatar } from "@/modules/services/hooks/use-user-avatar";

export const Navbar = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [logoutOpenModal, setLogoutModalOpen] = useState(false);
  const { avatarUrl, isLoading } = useUserAvatar();

  const getUserInitials = () => {
    if (!user?.name) return "U";
    return user.name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getRoleLabel = () => {
    if (user?.role === "ADMINISTRADOR") return "Admin";
    if (user?.role === "OPERADOR") return "Operador";
    return "Gerente";
  };

  const handleLogout = () => {
    logout();
    navigate("/auth/login");
  };

  return (
    <>
      <div className="flex h-16 items-center px-4 md:px-6 justify-between w-full">
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-foreground truncate max-w-[120px] md:max-w-none">
            {user?.name || "Usuário"}
          </span>
          <Badge variant="secondary" className="w-fit text-xs px-2 py-0 h-5">
            {getRoleLabel()}
          </Badge>
        </div>

        <div className="flex items-center gap-2 md:gap-3">
          <NotificationBadge />

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-8 w-8 rounded-full p-0">
                {isLoading ? (
                  <div className="h-full w-full rounded-full bg-slate-200 animate-pulse" />
                ) : (
                  <Avatar className="h-8 w-8">
                    {avatarUrl ? (
                      <AvatarImage src={avatarUrl} alt={user?.name || "Avatar"} />
                    ) : null}
                    <AvatarFallback className="bg-primary/10 text-primary text-sm font-medium">
                      {getUserInitials()}
                    </AvatarFallback>
                  </Avatar>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none truncate">
                    {user?.name || "Usuário"}
                  </p>
                  <p className="text-xs leading-none text-muted-foreground truncate">
                    {user?.email || "usuario@exemplo.com"}
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link to="/home/perfil">
                  <CircleUser className="mr-2 h-4 w-4" />
                  <span>Perfil</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/home/configuracoes">
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Configurações</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/home/backups">
                  <Database className="mr-2 h-4 w-4" />
                  <span>Backups</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => setLogoutModalOpen(true)}
                className="text-red-600 focus:text-red-600 focus:bg-red-50"
              >
                <LogOut className="mr-2 h-4 w-4" />
                <span>Sair</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <Dialog open={logoutOpenModal} onOpenChange={setLogoutModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 mb-4">
              <Info className="text-red-500 h-6 w-6" />
            </div>
            <DialogTitle className="text-center text-xl">
              Terminar Sessão
            </DialogTitle>
            <DialogDescription className="text-center pt-2">
              Tens certeza que desejas sair?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4">
            <Button
              variant="outline"
              onClick={() => setLogoutModalOpen(false)}
              className="flex-1 sm:flex-1"
            >
              Não
            </Button>
            <Button
              onClick={handleLogout}
              variant="destructive"
              className="flex-1 sm:flex-1"
            >
              Sim, Sair
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};