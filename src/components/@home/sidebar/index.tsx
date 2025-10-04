import { menuItems } from "@/lib/menu";
import { Link, useLocation } from "react-router-dom";

export default function Sidebar() {
  const url = useLocation();

  return (
    <>
      <section className="lg:w-56 overflow-y-hidden w-40 md:w-52 sm:w-44 xl:w-60 h-screen">
        {menuItems.map((i) => (
          <nav key={i.path} className="mx-3 py-2 flex flex-col m-auto gap-2">
            <ul
              className={`
              ${
                url.pathname === `/${i.path}`
                  ? "bg-[#000000] text-white rounded-md cursor-pointer hover:scale-105 transition-all "
                  : "hover:scale-105 transition-all"
              }
            flex items-center py-2 gap-2 px-2 transition-all cursor-pointer
            `}
            >
              <li>{i.icon}</li>
              <li className="text-sm ">
                <Link className="text-sm" to={`/${i.path}`}>
                  {i.name}
                </Link>
              </li>
            </ul>
          </nav>
        ))}
      </section>
    </>
  );
}
