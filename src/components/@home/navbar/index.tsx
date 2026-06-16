import { Button } from "@/components/ui/button";
import { api } from "@/modules/services/api/axios";
import { useAuthStore } from "@/modules/services/store/auth-store";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, CircleUser, Settings, LogOut, Info, CheckCheck, BellOff } from "lucide-react";
import { useState, useEffect } from "react";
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
import { toast } from "sonner";

interface Notification {
  id: string;
  message: string;
  read: boolean;
  created_at: string;
  user_id: string;
}

export const Navbar = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [logoutOpenModal, setLogoutModalOpen] = useState(false);
  
  // Estado local para notificações com persistência
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Chave para localStorage
  const getStorageKey = () => `notifications-read-${user?.id_user || 'anonymous'}`;

  // Carregar estado salvo das notificações
  const loadSavedReadStatus = (notifs: Notification[]): Notification[] => {
    try {
      const saved = localStorage.getItem(getStorageKey());
      if (saved) {
        const readIds = JSON.parse(saved) as string[];
        return notifs.map(n => ({
          ...n,
          read: readIds.includes(n.id) ? true : n.read
        }));
      }
    } catch (error) {
      console.error("Erro ao carregar status das notificações:", error);
    }
    return notifs;
  };

  // Salvar estado das notificações
  const saveReadStatus = (notifs: Notification[]) => {
    try {
      const readIds = notifs.filter(n => n.read).map(n => n.id);
      localStorage.setItem(getStorageKey(), JSON.stringify(readIds));
    } catch (error) {
      console.error("Erro ao salvar status das notificações:", error);
    }
  };

  // Buscar notificações do backend
  const { refetch: refetchNotifications } = useQuery<Notification[]>({
    queryKey: ["notifications", user?.id_user],
    queryFn: async () => {
      try {
        const response = await api.get(`/notification/${user?.id_user}`);
        const data = response.data || [];
        // Aplicar estado salvo
        const withSavedStatus = loadSavedReadStatus(data);
        setNotifications(withSavedStatus);
        saveReadStatus(withSavedStatus);
        return withSavedStatus;
      } catch (error) {
        console.error("Erro ao buscar notificações:", error);
        return [];
      }
    },
    enabled: !!user?.id_user,
    refetchInterval: 30000,
  });

  // Inicializar notificações ao montar
  useEffect(() => {
    if (user?.id_user) {
      refetchNotifications();
    }
  }, [user?.id_user]);

  // Atualizar notificações quando o dropdown abrir
  useEffect(() => {
    if (isNotificationOpen && user?.id_user) {
      refetchNotifications();
    }
  }, [isNotificationOpen]);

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
    if (user?.role === "ADMINISTRADOR") return "destructive";
    if (user?.role === "OPERADOR") return "secondary";
    return "default";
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

  // Contar não lidas
  const unreadCount = notifications.filter((n) => !n.read).length;

  // Marcar uma notificação como lida (persistente)
  const handleMarkAsRead = (notificationId: string) => {
    const updated = notifications.map((n) =>
      n.id === notificationId ? { ...n, read: true } : n
    );
    setNotifications(updated);
    saveReadStatus(updated);
    
    // Atualizar cache do React Query
    queryClient.setQueryData(
      ["notifications", user?.id_user],
      updated
    );
    
    toast.success("Notificação marcada como lida");
  };

  // Marcar todas como lidas (persistente)
  const handleMarkAllAsRead = () => {
    const updated = notifications.map((n) => ({ ...n, read: true }));
    setNotifications(updated);
    saveReadStatus(updated);
    
    queryClient.setQueryData(
      ["notifications", user?.id_user],
      updated
    );
    
    toast.success("Todas as notificações marcadas como lidas");
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-16 items-center px-4 md:px-6 justify-between">
        {/* Left Section - User Info */}
        <div className="flex items-center gap-3">
          <div className="flex flex-col">
            <span className="text-sm font-medium text-foreground truncate max-w-[120px] md:max-w-none">
              {user?.name || "Usuário"}
            </span>
            <Badge
              variant={getRoleBadgeVariant()}
              className="w-fit text-xs px-2 py-0 h-5"
            >
              {getRoleLabel()}
            </Badge>
          </div>
        </div>

        {/* Right Section - Actions */}
        <div className="flex items-center gap-2 md:gap-3">
          {/* Notifications Dropdown */}
          <DropdownMenu
            open={isNotificationOpen}
            onOpenChange={(open) => {
              setIsNotificationOpen(open);
            }}
          >
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="relative hover:bg-accent h-9 w-9 md:h-10 md:w-10"
                aria-label="Notificações"
              >
                <Bell className="h-4 w-4 md:h-5 md:w-5 text-muted-foreground" />
                {unreadCount > 0 && (
                  <Badge
                    variant="destructive"
                    className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-[10px]"
                  >
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </Badge>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[320px] md:w-80 max-h-[500px]">
              <DropdownMenuLabel className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Bell className="h-4 w-4" />
                  Notificações
                </span>
                {unreadCount > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-xs h-7 px-2"
                    onClick={handleMarkAllAsRead}
                  >
                    <CheckCheck className="h-3 w-3 mr-1" />
                    Marcar todas
                  </Button>
                )}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {notifications.length === 0 ? (
                <div className="py-8 text-center text-sm text-muted-foreground">
                  <BellOff className="h-8 w-8 mx-auto mb-2 opacity-20" />
                  Nenhuma notificação
                </div>
              ) : (
                <div className="max-h-80 overflow-y-auto">
                  {notifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={`flex flex-col items-start gap-1 p-3 cursor-pointer ${
                        !notification.read ? "bg-muted/50" : ""
                      } hover:bg-muted/70 transition-colors rounded-md`}
                      onClick={() => handleMarkAsRead(notification.id)}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span
                          className={`text-sm ${
                            !notification.read
                              ? "font-medium"
                              : "text-muted-foreground"
                          }`}
                        >
                          {notification.message}
                        </span>
                        {!notification.read && (
                          <Badge variant="default" className="h-4 px-1 text-[10px] flex-shrink-0 ml-2">
                            Nova
                          </Badge>
                        )}
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {new Date(notification.created_at).toLocaleString("pt-PT", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  ))}
                </div>
              )}
              {notifications.length > 0 && (
                <>
                  <DropdownMenuSeparator />
                  <div className="p-2 text-center">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-xs text-muted-foreground w-full"
                      onClick={() => setIsNotificationOpen(false)}
                    >
                      Fechar
                    </Button>
                  </div>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* User Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-8 w-8 rounded-full p-0">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-primary/10 text-primary text-sm font-medium">
                    {getUserInitials()}
                  </AvatarFallback>
                </Avatar>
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
              <DropdownMenuItem onClick={() => navigate("/home/perfil")}>
                <CircleUser className="mr-2 h-4 w-4" />
                <span>Perfil</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate("/home/configuracoes")}>
                <Settings className="mr-2 h-4 w-4" />
                <span>Configurações</span>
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

      {/* Logout Confirmation Dialog */}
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
          <DialogFooter className="flex flex-col sm:flex-row gap-2 mt-4">
            <Button
              variant="outline"
              onClick={() => setLogoutModalOpen(false)}
              className="flex-1"
            >
              Não
            </Button>
            <Button
              onClick={handleLogout}
              className="flex-1 bg-red-500 hover:bg-red-600 text-white"
            >
              Sim, Sair
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </header>
  );
};