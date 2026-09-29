import { Banknote, BarChart3, Boxes, Building2, CreditCard, FileText,  Layers, LayoutDashboard, Receipt, ShoppingCart, Store, Truck, UserCog, Users, Warehouse } from "lucide-react";

export const elementGerente = [
  { icon: <LayoutDashboard className="size-4" />, name: "Dashboard", path: "/dashboard", },
  { icon: <Store className="size-4" />, name: "Vender", path: "/home/venda" },
  { icon: <Users className="size-4" />, name: "Usuários", path: "/home/usuarios" },
  { icon: <Building2 className="size-4" />, name: "Clientes", path: "/home/clientes" },
  { icon: <Receipt className="size-4" />, name: "Faturas", path: "/home/faturas" },
  { icon: <Truck className="size-4" />, name: "Fornecedores", path: "/home/fornecedores" },
  { icon: <ShoppingCart className="size-4" />, name: "Produtos", path: "/home/produtos" },
  { icon: <Warehouse className="size-4" />, name: "Estoque", path: "/home/estoque" },
  { icon: <CreditCard className="size-4" />, name: "Vendas a Crédito", path: "/home/vendas-credito" },
  { icon: <BarChart3 className="size-4" />, name: "Relatórios", path: "/home/relatorios" },
  { icon: <Banknote className="size-4" />, name: "Caixa", path: "/home/caixa" },
  { icon: <Layers className="size-4" />, name: "Categorias", path: "/home/categorias" },
  { icon: <Boxes className="size-4" />, name: "Inventário", path: "/home/inventario" },
];

export const elementOperador = [
  { icon: <LayoutDashboard className="size-4" />, name: "Dashboard", path: "/dashboard" },
  { icon: <Store className="size-4" />, name: "Vender", path: "/home/venda" },
  { icon: <Receipt className="size-4" />, name: "Faturas", path: "/home/faturas" },
  { icon: <Banknote className="size-4" />, name: "Caixa", path: "/home/caixa" },
  { icon: <ShoppingCart className="size-4" />, name: "Produtos", path: "/home/produtos" },
  { icon: <Building2 className="size-4" />, name: "Clientes", path: "/home/clientes" },

];

export const elementAdmin = [
  { icon: <LayoutDashboard className="size-4" />, name: "Dashboard", path: "/dashboard" },
  { icon: <Truck className="size-4" />, name: "Fornecedores", path: "/home/fornecedores" },
  { icon: <Users className="size-4" />, name: "Clientes", path: "/home/clientes" },
  { icon: <UserCog className="size-4" />, name: "Usuários", path: "/home/usuarios" },
  { icon: <Store className="size-4" />, name: "Vender", path: "/home/venda" },
  { icon: <CreditCard className="size-4" />, name: "Vendas a Crédito", path: "/home/vendas-credito" },
  { icon: <ShoppingCart className="size-4" />, name: "Produtos", path: "/home/produtos" },
  { icon: <Warehouse className="size-4" />, name: "Estoque", path: "/home/estoque" },
  { icon: <Receipt className="size-4" />, name: "Faturas", path: "/home/faturas" },
  { icon: <Banknote className="size-4" />, name: "Caixa", path: "/home/caixa" },
  { icon: <BarChart3 className="size-4" />, name: "Relatórios", path: "/home/relatorios" },
  { icon: <Layers className="size-4" />, name: "Categorias", path: "/home/categorias" },
  { icon: <Boxes className="size-4" />, name: "Inventário", path: "/home/inventario" },
  { icon: <FileText className="size-4" />, name: "Logs do Sistema", path: "/home/logs" },

];
