import { useSidebar } from "@/components/ui/sidebar";

export const Logo = () => {
  const { state } = useSidebar();
  const isCollapsed = state === "collapsed";

  if (isCollapsed) {
    return (
      <div className="flex items-center justify-center">
        <span className="font-bold text-lg">E</span>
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