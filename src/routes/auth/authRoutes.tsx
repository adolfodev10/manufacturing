import { ChangePassword } from "@/pages/auth/change-password";
import { ForgotPassword } from "@/pages/auth/forgot-password";
import { Login } from "@/pages/auth/login";
import { Register } from "@/pages/auth/register";
import { ResetPassword } from "@/pages/auth/reset-password";
import { AuthLayout } from "@/pages/layout/authLayout";
import { NotFound } from "@/pages/not-found";

export const AuthRoutes: IRouteProps = {
  path: "/auth",
  element: AuthLayout,
  visibility: "auth",
  children: [
    {
      path: "/auth/login",
      element: Login,
      visibility: "auth",
    },
    {
      path: "/auth/register",
      element: Register,
      visibility: "auth",
    },
    {
      path: "/auth/forgot-password",
      element: ForgotPassword,
      visibility: "auth",
    },
    {
      path: "/auth/reset-password",
      element: ResetPassword,
      visibility: "auth"
    },
    {
      path: "/auth/change-password",
      element: ChangePassword,
      visibility: "auth"
    },
    {
      path: "*",
      element: NotFound,
      visibility: "auth",
    },
  ],
};
