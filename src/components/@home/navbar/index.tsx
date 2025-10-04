import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Bell } from "lucide-react";

export const Navbar = () => {
  return (
    <header className="flex w-full h-16 px-3 items-center justify-between">
      <div className="flex items-center">
        <Logo />
      </div>

      <div className="flex items-center">
        <Button className="m-5 w-1/2 p-2 bg-black">
          <Bell />
        </Button>
        <img
          src="https://avatars.githubusercontent.com/u/181166117?v=4"
          className="w-11 h-8 object-cover bg-cover rounded-md"
        />
      </div>
    </header>
  );
};
