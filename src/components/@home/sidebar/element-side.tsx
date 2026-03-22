import { useLocation, useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import { elementAdmin, elementGerente, elementOperador } from "./element";
import { useAuthStore } from "@/modules/services/store/auth-store";

interface ElementSideBarProps {
  isHovered: boolean;
}

export const ElementSideBar: React.FC<ElementSideBarProps> = ({
  isHovered,
}) => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const role = user?.role;
  const menu = role === "ADMINISTRADOR" ? elementAdmin : role === "OPERADOR" ? elementOperador : elementGerente;

  const handleLogout = () => {
    logout();
    navigate("/auth/login");
  };

  return (
    <div className="flex flex-col gap-32 w-full max-h-max justify-between">
      <div className="flex flex-col text-sm gap-3 w-full font-normal mt-11">
        {menu.map((e) => {
          const isActive = location.pathname === e.path;

          return (
            <div
              key={e.name}
              onClick={() => typeof e.path === "string" && navigate(e.path)}
              className={`${
                isActive ? "bg-black text-white" : "bg-transparent"
              } rounded-lg p-2 font-extralight flex  ${
                isHovered ? "gap-3" : "justify-center"
              } w-full text-[13px] cursor-pointer`}
            >
              <span className="flex-shrink-0">{e.icon}</span>
              {isHovered && <span className="flex truncate">{e.name}</span>}
            </div>
          );
        })}

        <div
          onClick={handleLogout}
          className={`flex-shrink-0 gap-5 rounded-lg p-2 font-extralight flex ${
            isHovered ? "gap-5" : "justify-center"
          } w-full text-[13px] cursor-pointer`}
        >
          <span className="flex gap-6">
            <LogOut className="stroke-1.5 stroke-current size-4" />
            {isHovered && <span className="flex truncate">Sair</span>}
          </span>
        </div>
      </div>
    </div>
  );
};
