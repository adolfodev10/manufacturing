import { Dashboard } from "@/pages/dashboard";
import { DashLayout } from "@/pages/layout/dashLayout";

export const DashRoutes: IRouteProps = {
  path: "/dashboard",
  element: DashLayout,
  visibility: "private",
  children: [
    {
      path: "/dashboard",
      element: Dashboard,
      visibility: "private",
    },
  ],
};
