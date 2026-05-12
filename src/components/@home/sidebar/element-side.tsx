import { useLocation, useNavigate } from "react-router-dom";
import { elementAdmin, elementGerente, elementOperador } from "./element";
import { useAuthStore } from "@/modules/services/store/auth-store";

interface ElementSideBarProps {
  isHovered: boolean;
}

export const ElementSideBar: React.FC<ElementSideBarProps> = ({
  isHovered,
}) => {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const role = user?.role;
  const menu = role === "ADMINISTRADOR" ? elementAdmin : role === "OPERADOR" ? elementOperador : elementGerente;



  return (
    <div className="flex flex-col gap-20 w-full max-h-max justify-between">
      <div className="flex flex-col gap-[2px] text-sm  w-full font-normal mt-8">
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
      </div>
    </div>
  );
};
