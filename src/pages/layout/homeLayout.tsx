import { Navbar } from "@/components/@home/navbar";
import { SideBar } from "@/components/@home/sidebar";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Outlet } from "react-router-dom";

export const HomeLayout = () => {
  return (
    <SidebarProvider>
      <SideBar />
      <div className="flex flex-col flex-1 overflow-hidden">
        <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="flex items-center gap-2 px-3">
            <SidebarTrigger />
            <Navbar />
          </div>
        </header>
        <main className="flex-1 p-4 overflow-auto">
          <Outlet />
        </main>
      </div>
    </SidebarProvider>
  );
};