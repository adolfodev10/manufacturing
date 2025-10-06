import { menuItems } from "@/lib/menu";
import { LogOut } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

export default function Sidebar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    navigate("/auth/login");
  };
  return (
    <>
      <section className="overflow-y-hidden overflow-hidden w-40 md:w-52 sm:w-44 xl:w-60 h-screen">
        {menuItems.map((i) => {
          const isActive = location.pathname === i.path;
          return (
            <nav key={i.path} className="mx-3 py-2 flex flex-col m-auto gap-2">
              <ul
                className={`
              ${
                isActive
                  ? "bg-[#000000] text-white rounded-md cursor-pointer hover:scale-105 transition-all "
                  : "hover:scale-105 transition-all"
              }
            flex items-center py-2 gap-2 px-2 transition-all cursor-pointer
            `}
              >
                <li>{i.icon}</li>
                <li className="text-sm">
                  <Link className="text-sm" to={`${i.path}`}>
                    {i.name}
                  </Link>
                </li>
              </ul>
            </nav>
          );
        })}
        <div
          onClick={handleLogout}
          className="mx-5 my-6 w-full text-sm cursor-pointer"
        >
          <span className="flex gap-3">
            <LogOut className="stroke-1.5 size-4 stroke-current" />
            <span>Sair</span>
          </span>
        </div>
      </section>
    </>
  );
}
