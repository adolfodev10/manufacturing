import Sidebar from "@/components/@home/sidebar";
import { SideBar } from "@/components/@home/sidebar/sidebar";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { Outlet } from "react-router-dom";

export const DashLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden">
      <div className="hidden lg:block w-64 text-black">
        <Sidebar />
      </div>
      <div
        className={`fixed inset-0 z-40 bg-[#00000091] bg-opacity-50 transition-opacity lg:hidden ${
          sidebarOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
        onClick={() => setSidebarOpen(false)}
      >
        <div
          className={`relative h-full w-64 text-white transform transition-transform ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            className="absolute top-4 left-11 lg:hidden text-white"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={24} />
          </button>

          <div>
            <SideBar isMobile />
          </div>
        </div>
      </div>

      <div className="flex flex-col flex-1 overflow-y-auto">
        <div className="flex items-center justify-between p-4 border-b">
          <button
            className="lg:hidden cursor-pointer text-teal-700"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={28} />
          </button>
        </div>
        <main>

      <Outlet />
        </main>
    </div>
    </div>
  );
};
