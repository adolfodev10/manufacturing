// src/routes/rootRoutes.ts
import { Navigate } from "react-router-dom";

export const RootRoute: IRouteProps = {
  path: "/",
  element: () => <Navigate to="/home" replace />,
  visibility: "public",
};