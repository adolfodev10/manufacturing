import {
  Banknote,
  BarChart3,
  Building2,
  CreditCard,
  Database,
  FileText,
  Home,
  LayoutDashboard,
  Package,
  Receipt,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Store,
  Truck,
  UserCog,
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
  icon: <Banknote className="size-4" />,  
  name: "Caixa",
  path: "/home/caixa",
},
];


export const elementAdmin = [
  { icon: <Home className="size-4" />, name: "Dashboard", path: "/dashboard" },
  { icon: <Users className="size-4" />, name: "Clientes", path: "/home/clientes" },
  { icon: <UserCog className="size-4" />, name: "Usuários", path: "/home/usuarios" },
  { icon: <Store className="size-4" />, name: "Vendas", path: "/home/venda" },
  { icon: <ShoppingCart className="size-4" />, name: "Produtos", path: "/home/produtos" },
  { icon: <Package className="size-4" />, name: "Estoque", path: "/home/estoque" },
  { icon: <Receipt className="size-4" />, name: "Faturas", path: "/home/faturas" },
  { icon: <Banknote className="size-4" />, name: "Caixa", path: "/home/caixa" },
  { icon: <BarChart3 className="size-4" />, name: "Relatórios", path: "/home/relatorios" },
  { icon: <ShieldCheck className="size-4" />, name: "Perfis & Permissões", path: "/home/permissoes" },
  { icon: <FileText className="size-4" />, name: "Logs do Sistema", path: "/home/logs" },
  { icon: <Settings className="size-4" />, name: "Configurações", path: "/home/configuracoes" },
  { icon: <Database className="size-4" />, name: "Backups", path: "/home/backups" },
];
