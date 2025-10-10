import { Navbar } from "@/components/@home/navbar";
import Sidebar from "@/components/@home/sidebar";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { Outlet } from "react-router-dom";

export const HomeLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <div className="flex items-center justify-between p-2 bg-white z-50">
        <Navbar />
        <button
          className="lg:hidden text-black"
          onClick={() => setSidebarOpen(true)}
        >
          <Menu size={28} />
        </button>
      </div>

      <div
        className={`fixed inset-0 z-40 bg-black/50 transition-opacity lg:hidden 
        ${
          sidebarOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }
        `}
        onClick={() => setSidebarOpen(false)}
      >
        <div
          className={`relative h-full w-64 bg-gray-900 text-white transform transition-transform ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            className="absolute top-4 right-4 text-white"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={24} />
          </button>
          <Sidebar isMobile />
        </div>
      </div>

      <main className="flex-1 p-4 overflow-y-auto bg-gray-50">
        <Outlet />
      </main>
    </div>
  );
};
