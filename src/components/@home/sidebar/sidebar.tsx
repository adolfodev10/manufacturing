import { Logo } from "@/components/logo";
import { ElementSideBar } from "./element-side";

interface SideBarProps {
  isMobile?: boolean;
}

export const SideBar = ({ isMobile = false }: SideBarProps) => {
  return (
    <div
      className={`
            h-screen  px-4 py-3 bg-gray-100 flex flex-col items-center gap-1 z-50
            ${isMobile ? " text-black w-full" : "w-64 fixed text-black"}
            `}
    >
      <Logo />
      <ElementSideBar isHovered />
    </div>
  );
};
