import {
  BarChart3,
  Building2,
  CreditCard,
  Database,
  FileText,
  Home,
  LayoutDashboard,
  Package,
  Receipt,
  ShieldCheck,
  ShoppingCart,
  Store,
  Truck,
  Users,
  Warehouse,
} from "lucide-react";

export const elementGerente = [
  {
    icon: <LayoutDashboard className="size-4" />,
    name: "Dashboard",
    path: "/dashboard",
  },
  {
    icon: <Users className="size-4" />,
    name: "Usuários",
    path: "/home/usuarios",
  },
  {
    icon: <Building2 className="size-4" />,
    name: "Clientes",
    path: "/home/clientes",
  },
  {
    icon: <Truck className="size-4" />,
    name: "Fornecedores",
    path: "/home/fornecedores",
  },
  {
    icon: <ShoppingCart className="size-4" />,
    name: "Produtos",
    path: "/home/produtos",
  },
  {
    icon: <Warehouse className="size-4" />,
    name: "Estoque",
    path: "/home/estoque",
  },
  {
    icon: <CreditCard className="size-4" />,
    name: "Vendas a Crédito",
    path: "/home/vendas-credito",
  },
  {
    icon: <BarChart3 className="size-4" />,
    name: "Relatórios",
    path: "/home/relatorios",
  },

  {
    icon: <FileText className="size-4" />,
    name: "Fecho de Caixa",
    path: "/home/fecho-caixa",
  },
];

export const elementOperador = [
  {
    icon: <LayoutDashboard className="size-4" />,
    name: "Dashboard",
    path: "/dashboard",
  },
  {
    icon: <Store className="size-4" />,
    name: "Vender",
    path: "/home/venda",
  },
    {
    icon: <Receipt className="size-4" />,
    name: "Faturas",
    path: "/home/faturas",
  },
  {
    icon: <Users className="size-4" />,
    name: "Clientes",
    path: "/home/clientes",
  },
  {
    icon: <ShoppingCart className="size-4" />,
    name: "Produtos",
    path: "/home/produtos",
  },
  {
    icon: <Package className="size-4" />,
    name: "Consultar Estoque",
    path: "/home/estoque",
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
    path: "/home/usuarios",
  },
  {
    icon: <ShoppingCart className="size-4" />,
    name: "Produtos",
    path: "/home/produtos",
  },
  {
    icon: <Package className="size-4" />,
    name: "Estoque",
    path: "/home/estoque",
  },
  {
    icon: <BarChart3 className="size-4" />,
    name: "Relatórios",
    path: "/home/relatorios",
  },
  {
    icon: <ShieldCheck className="size-4" />,
    name: "Perfis & Permissões",
    path: "/home/permissoes",
  },
  {
    icon: <FileText className="size-4" />,
    name: "Logs do Sistema",
    path: "/home/logs",
  },
  {
    icon: <Database className="size-4" />,
    name: "Backups",
    path: "/home/backups",
  },
];
