import { Outlet } from "react-router-dom";

export const AuthLayout = () => {
  return (
    <div className="min-h-svh w-full flex items-center justify-center bg-slate-50 px-4 py-8 sm:px-6">
      <Outlet />
    </div>
  );
};