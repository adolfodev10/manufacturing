import { Dashboard } from "@/pages/dashboard";
import { DashLayout } from "@/pages/layout/dashLayout";

export const DashRoutes: IRouteProps = {
  path: "/home",
  element: DashLayout,
  visibility: "private",
  children: [
    {
      path: "/home",
      element: Dashboard,
      visibility: "private",
    },
  ],
};
