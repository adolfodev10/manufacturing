import { useContext } from "react";
import { Link } from "react-router-dom";
import { SidebarContext } from "@/components/ui/sidebar";
import { Factory } from "lucide-react";

type LogoProps = {
  collapsed?: boolean;
  variant?: "sidebar" | "default";
  size?: "sm" | "md" | "lg";
};

export const Logo = ({ collapsed, variant = "default", size = "md" }: LogoProps) => {
  const ctx = useContext(SidebarContext);
  const isCollapsed = collapsed ?? ctx?.state === "collapsed";

  const showSubtitle = !isCollapsed;
  const isSidebar = variant === "sidebar";

  const sizeClasses = {
    sm: { mark: "w-6 h-6", text: "text-base" },
    md: { mark: "w-8 h-8", text: "text-lg" },
    lg: { mark: "w-10 h-10", text: "text-2xl" },
  }[size];

  // Colapsado: só a marca
  if (isCollapsed) {
    return (
      <Link
        to="/home"
        aria-label="EKO — Página inicial"
        className="flex items-center justify-center p-2 rounded-lg hover:bg-slate-100 transition-colors"
      >
        <Factory className={`${sizeClasses.mark} text-violet-600`} aria-hidden="true" />
      </Link>
    );
  }

  // Expandido
  return (
    <Link
      to="/home"
      aria-label="EKO — Página inicial"
      className={`flex flex-col items-center gap-1.5 group ${
        isSidebar ? "" : "py-2"
      }`}
    >
      <div className="flex items-center gap-2">
        <Factory className={`${sizeClasses.mark} text-violet-600`} aria-hidden="true" />
        <span className={`${sizeClasses.text} font-bold tracking-tight text-slate-900`}>
          EKO
        </span>
      </div>
      {showSubtitle && (
        <p className="text-xs text-slate-500 text-center leading-tight">
          Sistema de Manufaturação
        </p>
      )}
    </Link>
  );
};