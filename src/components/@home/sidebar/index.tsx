import { Logo } from "@/components/logo";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarProvider,
} from "@/components/ui/sidebar";
import { ElementSideBar } from "./element-side";

export const SideBar = () => {
  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <SidebarHeader className="flex items-center justify-center p-4">
          <Logo />
        </SidebarHeader>
        <SidebarContent>
          <ElementSideBar />
        </SidebarContent>
      </Sidebar>
    </SidebarProvider>
  );
};