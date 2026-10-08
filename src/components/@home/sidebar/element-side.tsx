import { useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { elementAdmin, elementGerente, elementOperador } from "./element";
import { useAuthStore } from "@/modules/services/store/auth-store";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
} from "@/components/ui/sidebar";

export const ElementSideBar = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const menu = useMemo(() => {
    const role = user?.role?.toUpperCase();
    if (role === "ADMINISTRADOR") return elementAdmin;
    if (role === "OPERADOR") return elementOperador;
    if (role === "GERENTE") return elementGerente;
    return [];
  }, [user?.role]);

  return (
    <SidebarGroup>
      <SidebarGroupContent>
        <SidebarMenu>
          {menu.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <SidebarMenuButton
                key={item.path}
                asChild
                isActive={isActive}
                tooltip={item.name}
                className={
                  isActive
                    ? "bg-black text-white font-medium hover:bg-neutral-800 hover:text-white data-[active=true]:bg-black data-[active=true]:text-white"
                    : ""
                }
              >
                <button onClick={() => navigate(item.path)}>
                  <item.icon />
                  <span>{item.name}</span>
                </button>
              </SidebarMenuButton>
            );
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
};