import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Bell } from "lucide-react";

export const Navbar = () => {
  return (
    <header className="flex w-full h-8 px-3  items-center justify-between">
      <div className="flex items-center">
        <Logo />
      </div>

      <div className="flex items-center gap-2">
        <Button className="bg-transparent shadow-none">
          <Bell  className="text-black" size={24}/>
        </Button>
        <img
          src="https://avatars.githubusercontent.com/u/181166117?v=4"
          className="w-8 h-8 object-cover rounded-full"
        />
      </div>
    </header>
  );
};
