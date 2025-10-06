import {
  BarChart3,
  Database,
  FileText,
  Home,
  LayoutDashboard,
  LineChart,
  Package,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Users,
} from "lucide-react";

export const element = [
  {
    icon: <LayoutDashboard className="size-4" />,
    name: "Dashboard",
    path: "/",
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

export const elementAdmin = [
  {
    icon: <Home className="" />,
    name: "Painel",
    path: "/home",
  },
  {
    icon: <Users className="" />,
    name: "Usuários",
    path: "/usuarios",
  },
  {
    icon: <ShoppingCart className="" />,
    name: "Produtos",
    path: "/produtos",
  },
  {
    icon: <Package className="" />,
    name: "Estoque",
    path: "/estoque",
  },
  {
    icon: <BarChart3 className="" />,
    name: "Relatórios",
    path: "/relatorios",
  },
  {
    icon: <FileText className="" />,
    name: "Logs do Sistema",
    path: "/logs",
  },
  {
    icon: <Database className="" />,
    name: "Backups",
    path: "/backups",
  },
  {
    icon: <ShieldCheck className="" />,
    name: "Permissões",
    path: "/permissoes",
  },
  {
    icon: <Settings className="" />,
    name: "Configurações",
    path: "/configuracoes",
  },
];
