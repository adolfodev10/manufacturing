import { Home } from "@/pages/home";
import { HomeLayout } from "@/pages/layout/homeLayout";
import { Produtos } from "@/pages/produtos";

export const HomesRoutes: IRouteProps = {
  path: "/",
  element: HomeLayout,
  visibility: "private",
  children: [
    {
      path: "/",
      element: Home,
      visibility: "private",
    },
    {
      path: "/produtos",
      element: Produtos,
      visibility: "private",
    },
  ],
};
