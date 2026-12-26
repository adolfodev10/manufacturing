import {
  Banknote, BarChart3, Boxes, Building2,
  //  CreditCard,
  FileText, Layers, LayoutDashboard, Receipt, ShoppingCart, Store, Truck, UserCog, Users, Warehouse
} from "lucide-react";

export const elementGerente = [
  { icon: LayoutDashboard, name: "Dashboard", path: "/home" },
  { icon: Store, name: "Vender", path: "/home/venda" },
  { icon: Users, name: "Usuários", path: "/home/usuarios" },
  { icon: Building2, name: "Clientes", path: "/home/clientes" },
  { icon: Receipt, name: "Faturas", path: "/home/faturas" },
  { icon: Truck, name: "Fornecedores", path: "/home/fornecedores" },
  { icon: ShoppingCart, name: "Produtos", path: "/home/produtos" },
  { icon: Warehouse, name: "Estoque", path: "/home/estoque" },
  // { icon: CreditCard, name: "Vendas a Crédito", path: "/home/vendas-credito" },
  { icon: BarChart3, name: "Relatórios", path: "/home/relatorios" },
  { icon: Banknote, name: "Caixa", path: "/home/caixa" },
  { icon: Layers, name: "Categorias", path: "/home/categorias" },
  { icon: Boxes, name: "Inventário", path: "/home/inventario" },
];

export const elementOperador = [
  { icon: LayoutDashboard, name: "Dashboard", path: "/home" },
  { icon: Store, name: "Vender", path: "/home/venda" },
  { icon: Receipt, name: "Faturas", path: "/home/faturas" },
  { icon: Banknote, name: "Caixa", path: "/home/caixa" },
  { icon: ShoppingCart, name: "Produtos", path: "/home/produtos" },
  { icon: Building2, name: "Clientes", path: "/home/clientes" },
];

export const elementAdmin = [
  { icon: LayoutDashboard, name: "Dashboard", path: "/home" },
  { icon: Truck, name: "Fornecedores", path: "/home/fornecedores" },
  { icon: Users, name: "Clientes", path: "/home/clientes" },
  { icon: UserCog, name: "Usuários", path: "/home/usuarios" },
  { icon: Store, name: "Vender", path: "/home/venda" },
  // { icon: CreditCard, name: "Vendas a Crédito", path: "/home/vendas-credito" },
  { icon: ShoppingCart, name: "Produtos", path: "/home/produtos" },
  { icon: Warehouse, name: "Estoque", path: "/home/estoque" },
  { icon: Receipt, name: "Faturas", path: "/home/faturas" },
  { icon: Banknote, name: "Caixa", path: "/home/caixa" },
  { icon: BarChart3, name: "Relatórios", path: "/home/relatorios" },
  { icon: Layers, name: "Categorias", path: "/home/categorias" },
  { icon: Boxes, name: "Inventário", path: "/home/inventario" },
  { icon: FileText, name: "Logs do Sistema", path: "/home/logs" },
];