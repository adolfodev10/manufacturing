import { Button } from "@/components/ui/button";
import { api } from "@/modules/services/api/axios";
import { useAuthStore } from "@/modules/services/store/auth-store";
import { useQuery } from "@tanstack/react-query";
import { Bell, CircleUser, Settings, LogOut, Info } from "lucide-react"; // 👈 Adicionar LogOut
import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export const Navbar = () => {
  const { user, logout } = useAuthStore(); // 👈 Adicionar logout
  const navigate = useNavigate();
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [logoutOpenModal, setLogoutModalOpen] = useState(false);

  const { data: notifications } = useQuery({
    queryKey: ["notifications"],
    queryFn: async () => {
      const response = await api.get(`/notification/${user?.id_user}`);
      return response.data;
    },
    enabled: !!user?.id_user,
  });

  const unreadCount = notifications?.map((n: any) => !n.read);
  const readCount = notifications?.map((n: any) => n.read);

  if (readCount) {
    let n: any = notifications.map((n: any) => n.message).toString();
    n = ["Teste", "Outro Teste"];
  }

  if (isNotificationOpen) {
    unreadCount[0] = readCount;
  }

  const getUserInitials = () => {
    if (!user?.name) return "U";
    return user.name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getRoleBadgeVariant = () => {
    if (user?.role === "ADMINISTRADOR") {
      return "destructive";
    } else if (user?.role === "OPERADOR") {
      return "secondary";
    }
    return "default";
  };

  const getRoleLabel = () => {
    if (user?.role === "ADMINISTRADOR") {
      return "Admin";
    } else if (user?.role === "OPERADOR") {
      return "Operador";
    }
    return "Gerente";
  };

  // 👇 Função de logout
  const handleLogout = () => {
    logout();
    navigate("/auth/login");
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-16 items-center px-6 justify-between">
        {/* Left Section - User Info */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="flex flex-col">
              <span className="text-sm font-medium text-foreground">
                {user?.name}
              </span>
              <Badge
                variant={getRoleBadgeVariant()}
                className="w-fit text-xs px-2 py-0 h-5"
              >
                {getRoleLabel()}
              </Badge>
            </div>
          </div>
        </div>

        {/* Right Section - Actions */}
        <div className="flex items-center gap-3">
          {/* Notifications */}
          <DropdownMenu
            open={isNotificationOpen}
            onOpenChange={setIsNotificationOpen}
          >
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="relative hover:bg-accent"
              >
                <Bell className="h-5 w-5 text-muted-foreground" />
                {unreadCount > 0 && (
                  <Badge
                    variant="destructive"
                    className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs"
                  >
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </Badge>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
              <DropdownMenuLabel className="flex items-center justify-between">
                <span>Notificações</span>
                {unreadCount > 0 && (
                  <Badge variant="outline" className="text-xs">
                    {unreadCount} não lidas
                  </Badge>
                )}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {notifications?.length === 0 && isNotificationOpen ? (
                <div className="py-8 text-center text-sm text-muted-foreground">
                  Nenhuma notificação
                </div>
              ) : (
                notifications?.map((notification: any) => (
                  <DropdownMenuItem
                    key={notification.id}
                    className="flex flex-col items-start gap-1 p-3 cursor-pointer"
                  >
                    {!notification.read && readCount && (
                      <div className="flex items-center justify-between w-full">
                        <span className="font-medium text-sm">
                          {notification.title}
                        </span>
                        <Badge
                          variant="default"
                          className={`h-4 px-1 text-[10px] bg-transparent`}
                        >
                          {readCount ? "" : "Nova"}
                        </Badge>
                      </div>
                    )}
                    <span className="text-xs text-muted-foreground">
                      {readCount ? "Sem Notificação" : notification.message}
                    </span>
                  </DropdownMenuItem>
                ))
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* User Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-primary/10 text-primary text-sm">
                    {getUserInitials()}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">
                    {user?.name}
                  </p>
                  <p className="text-xs leading-none text-muted-foreground">
                    {user?.email || "usuario@exemplo.com"}
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => navigate("/home/perfil")}>
                <CircleUser className="mr-2 h-4 w-4" />
                <span>Perfil</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate("/home/configuracoes")}>
                <Settings className="mr-2 h-4 w-4" />
                <span>Configurações</span>
              </DropdownMenuItem>

              {/* 👇 BOTÃO SAIR */}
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

      <Dialog open={logoutOpenModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div
              className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full  mb-4`}
            >
              <Info className="text-red-500" />
            </div>
            <DialogTitle className="text-center text-xl">
              Terminar Sessão
            </DialogTitle>
            <DialogDescription className="text-center pt-2">
              Tens certeza que desejas sair?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex flex-col sm:flex-row gap-2 mt-4">
            <Button
              variant="outline"
              onClick={() => setLogoutModalOpen(false)}
              className="flex-1"
            >
              Não
            </Button>
            <Button
              onClick={() => {
                handleLogout();
              }}
              className={`flex-1 hover:bg-red-400 bg-red-500`}
            >
              Sim
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </header>
  );
};
