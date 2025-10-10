import { menuItems } from "@/lib/menu";
import { LogOut } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";



export default function Sidebar({isMobile, onClose}: SidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    navigate("/auth/login");
  };
  return (
    <aside className={`h-full ${
      isMobile ? "bg-black text-white" : "bg-white text-black border-r"
    }`
    }>
      <nav className="flex flex-col py-24 h-full justify-between">
        <div className="space-y-1">
        {menuItems.map((i) => {
          const isActive = location.pathname === i.path;
          return (
            <Link
             key={i.path} 
             to={i.path}
             onClick={isMobile ? onClose : undefined}
             className={`flex mx-5 items-center gap-2 px-4 py-2 rounded-md transition-all text-sm font-medium ${
              isActive ? isMobile ? "mx-5 bg-white/10" : 
              "bg-black text-white": isMobile
              ? "hover:bg-white/10": "hover:bg-gray-100"
             }`}
             >
              {i.icon}
              <span>{i.name}</span>
                  </Link>
          );
        })}
        </div>



        <button
          onClick={handleLogout}
          className={`flex items-center gap-2 px-4 py-2 text-sm font-medium transition-all ${
            isMobile ? "text-white hover:bg-white/10" : "text-gray-700 hover:bg-gray-100"
          }`}
        >
            <LogOut className="stroke-1.5 size-4 " />
            <span>Sair</span>
        </button>
      </nav>
    </aside>
  );
}
