import {
  BarChart3,
  Database,
  FileText,
  LayoutDashboard,
  LineChart,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Users,
} from "lucide-react";

export const menuItems = [
  {
    icon: <LayoutDashboard className="size-4" />,
    name: "Dashboard",
    path: "/home",
  },
  {
    icon: <Users className="size-4" />,
    name: "Usuários",
    path: "/usuarios",
  },
  {
    icon: <ShoppingCart className="size-4" />,
    name: "Produtos",
    path: "/produtos",
  },
  {
    icon: <LineChart className="size-4" />,
    name: "Estoque",
    path: "/estoque",
  },
  {
    icon: <BarChart3 className="size-4" />,
    name: "Relatórios",
    path: "/relatorios",
  },
  {
    icon: <FileText className="size-4" />,
    name: "Logs de Sistema",
    path: "/logs",
  },
  {
    icon: <Database className="size-4" />,
    name: "Backups",
    path: "/backups",
  },
  {
    icon: <ShieldCheck className="size-4" />,
    name: "Permissões",
    path: "/permissoes",
  },
  {
    icon: <Settings className="size-4" />,
    name: "Configurações",
    path: "/settings",
  },
];
