import { menuItems } from "@/lib/menu";
import { useAuthStore } from "@/modules/services/store/auth-store";
import { LogOut } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

export default function Sidebar({ onClose }: SidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobile, setIsMobile] = useState(false);
  const { logout } = useAuthStore();

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 1024);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/auth/login");
  };

  return (
    <aside
      className={`h-full ${
        isMobile ? "bg-white text-black" : "bg-white text-black"
      }`}
    >
      <nav className="flex flex-col py-20 h-full justify-between">
        <div className="space-y-1">
          {menuItems.map((i) => {
            const isActive = location.pathname === i.path;
            return (
              <Link
                key={i.path}
                to={i.path}
                onClick={isMobile ? onClose : undefined}
                className={`flex mx-5 items-center hover:scale-105 gap-3 px-4 py-3 rounded-md transition-all text-sm font-medium ${
                  isActive
                    ? "mx-5 bg-black text-white"
                    : "bg-white text-black hover:bg-black/10"
                }`}
              >
                {i.icon}
                <span>{i.name}</span>
              </Link>
            );
          })}

          <button
            onClick={handleLogout}
            className={`flex mx-5 items-center gap-2 hover:scale-105 px-4 py-2 text-sm font-medium rounded-md transition-all w-1/2 ${
              isMobile
                ? "text-black hover:bg-black/10"
                : "text-black hover:bg-black/10"
            }`}
          >
            <LogOut className="stroke-1.5 size-4 " />
            <span>Sair</span>
          </button>
        </div>
      </nav>
    </aside>
  );
}
