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
  Store,
  Users,
} from "lucide-react";

export const element = [
  {
    icon: <LayoutDashboard className="size-4" />,
    name: "Dashboard",
    path: "/",
  },
  {
    icon: <Store className="size-4" />,
    name: "Vender",
    path: "/venda",
  },
  {
    icon: <Users className="size-4" />,
    name: "Clientes",
    path: "/clientes",
  },
  {
    icon: <ShoppingCart className="size-4" />,
    name: "Produtos",
    path: "/produtos",
  },
  {
    icon: <Package className="size-4" />,
    name: "Estoque",
    path: "/estoque",
  },
  {
    icon: <LineChart className="size-4" />,
    name: "Relatórios",
    path: "/relatorios",
  },
];

export const elementAdmin = [
  {
    icon: <Home className="size-4" />,
    name: "Painel",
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
    icon: <Package className="size-4" />,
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
    name: "Logs do Sistema",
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
    path: "/configuracoes",
  },
];
