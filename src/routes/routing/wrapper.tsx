import Cookies from "js-cookie";
import { Navigate, useLocation } from "react-router-dom";

const RouteWrapper = ({ element: Element, visibility }: IRouteWrapperProps) => {
  const token = Cookies.get("authManufacturing-token");
  const user =
    Cookies.get("authManufacturing-user") ||
    localStorage.getItem("authManufacturing-user");

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const location: any = useLocation();

  const from = location.state?.from?.pathname || "/";

  if ((!token || !user) && visibility === "private") {
    return <Navigate to="/auth/login" state={{ from: location }} />;
  }

  if (token && user && visibility === "auth") {
    return <Navigate to={from} replace />;
  }

  return <Element />;
};

export default RouteWrapper;
