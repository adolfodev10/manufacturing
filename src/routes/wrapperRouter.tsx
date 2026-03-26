import { AuthRoutes } from "./auth/authRoutes";
import { HomesRoutes } from "./auth/homeRoutes";
import { DashRoutes } from "./dash";
import { RootRoute } from "./rootRoutes";

export const WrapperRoutes = () => {
  return [RootRoute, AuthRoutes, DashRoutes, HomesRoutes];
};
