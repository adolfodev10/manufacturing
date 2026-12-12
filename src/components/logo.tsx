import { useContext } from "react";
import { SidebarContext } from "@/components/ui/sidebar";

type LogoProps = {
  collapsed?: boolean;
  variant?: "sidebar" | "default";
};

export const Logo = ({ collapsed, variant = "default" }: LogoProps) => {
  const ctx = useContext(SidebarContext);
  const isCollapsed = collapsed ?? ctx?.state === "collapsed";

  if (variant === "sidebar" && isCollapsed) {
    return (
      <div className="flex items-center justify-center">
        <span className="font-bold text-lg">E</span>
      </div>
    );
  }

  if (variant === "sidebar" || ctx?.state === "collapsed") {
    return (
      <div className="flex flex-col items-center gap-2">
        <h1 className="font-bold text-lg">EKO</h1>
        <p className="text-gray-500 text-xs ml-2">Sistema...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <h1 className="font-bold text-lg">EKO</h1>
      <p className="text-gray-500 text-xs">Sistema de Manufaturação</p>
    </div>
  );
};