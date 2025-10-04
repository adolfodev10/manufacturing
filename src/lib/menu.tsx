import {
  BarChart3,
  LayoutDashboard,
  LineChart,
  ShieldCheck,
  ShoppingCart,
  Store,
} from "lucide-react";

export const menuItems = [
  {
    icon: <LayoutDashboard className="size-4" />,
    name: "Dashboard",
    path: "/Dashboard",
  },
  {
    icon: <ShieldCheck className="size-4" />,
    key: "permission",
    label: "Permissões",
  },
  {
    icon: <Store className="size-4" />,
    key: "cases",
    label: "Storage",
  },
  {
    icon: <ShoppingCart className="size-4" />,
    key: "sightings",
    label: "Produtos",
  },
  {
    icon: <LineChart className="size-4" />,
    key: "sales",
    label: "Sales",
  },
  {
    icon: <BarChart3 className="size-4" />,
    key: "reports",
    label: "Reports",
  },
];
