import {
  BarChart3,
  Database,
  FileText,
  Handshake,
  Home,
  LayoutDashboard,
  LineChart,
  Package,
  ShieldCheck,
  ShoppingCart,
  Store,
  Users,
} from "lucide-react";

export const elementGerente = [
  {
    icon: <LayoutDashboard className="size-4" />,
    name: "Dashboard",
    path: "/dashboard",
  },
    {
    icon: <Users className="size-4" />,
    name: "Clientes",
    path: "/clientes",
  },
    {
    icon: <Handshake className="size-4" />,
    name: "Fornecedores",
    path: "/fornecedores",
  },
  {
    icon: <BarChart3 className="size-4" />,
    name: "Relatórios",
    path: "/relatorios",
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
    icon: <Users className="size-4" />,
    name: "Equipe",
    path: "/usuarios",
  },
  {
    icon: <FileText className="size-4" />,
    name: "Ordens de Produção",
    path: "/ordens-producao",
  },
];

export const elementOperador = [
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
    name: "Dashboard",
    path: "/dashboard",
  },
  {
    icon: <Users className="size-4" />,
    name: "Usuários",
    path: "/usuarios",
  },
  {
    icon: <ShieldCheck className="size-4" />,
    name: "Perfis & Permissões",
    path: "/permissoes",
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
];
