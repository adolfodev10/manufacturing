import { Backups } from "@/pages/backups";
import Caixa from "@/pages/caixa";
import CategoriasPage from "@/pages/categorias";
import { Clientes } from "@/pages/clientes";
import { Configuracoes } from "@/pages/configuracoes";
import Dashboard from "@/pages/dashboard";
import { Estoque } from "@/pages/estoque";
import Faturas from "@/pages/faturas";
import Formulas from "@/pages/formulas";
import { Fornecedores } from "@/pages/fornecedores";
import InventarioPage from "@/pages/inventario";
import { HomeLayout } from "@/pages/layout/homeLayout";
import { Logs } from "@/pages/logs";
import MateriasPrimas from "@/pages/materias-primas";
import { NotFound } from "@/pages/not-found";
import Perfil from "@/pages/perfil";
import { Permissoes } from "@/pages/permissoes";
import Producao from "@/pages/producao";
import { Produtos } from "@/pages/produtos";
import { Relatorios } from "@/pages/relatorios";
import { Usuarios } from "@/pages/usuarios";
import { Vendas } from "@/pages/venda";
import VendaCredito from "@/pages/vendaCredito";

export const HomesRoutes: IRouteProps = {
  path: "/home",
  element: HomeLayout,
  visibility: "private",
  children: [
    {
      path: "/home",
      element: Dashboard,
      visibility: "private",
    },
    {
      path: "/home/venda",
      element: Vendas,
      visibility: "private",
    },
    {
      path: "/home/clientes",
      element: Clientes,
      visibility: "private",
    },
    {
      path: "/home/faturas",
      element: Faturas,
      visibility: "private",
    },
    {
      path: "/home/caixa",
      element: Caixa,
      visibility: "private",
    },
    {
      path: "/home/fornecedores",
      element: Fornecedores,
      visibility: "private",
    },
    {
      path: "/home/produtos",
      element: Produtos,
      visibility: "private",
    },
    {
      path: "/home/usuarios",
      element: Usuarios,
      visibility: "private",
    },
    {
      path: "/home/estoque",
      element: Estoque,
      visibility: "private",
    },
    {
      path: "/home/vendas-credito",
      element: VendaCredito,
      visibility: "private",
    },
    {
      path: "/home/relatorios",
      element: Relatorios,
      visibility: "private",
    },
    {
      path: "/home/categorias",
      element: CategoriasPage,
      visibility: "private"
    },
    {
      path: "/home/logs",
      element: Logs,
      visibility: "private",
    },
    {
      path: "/home/backups",
      element: Backups,
      visibility: "private",
    },
    {
      path: "/home/permissoes",
      element: Permissoes,
      visibility: "private",
    },
    {
      path: "/home/configuracoes",
      element: Configuracoes,
      visibility: "private",
    },
    {
      path: "/home/producao",
      element: Producao,
      visibility: "private",
    },
    {
      path: "/home/materias-primas",
      element: MateriasPrimas,
      visibility: "private",
    },
    {
      path: "/home/formulas",
      element: Formulas,
      visibility: "private"
    },
    {
      path: "/home/perfil",
      element: Perfil,
      visibility: "private"
    },
    {
      path: "/home/inventario",
      element: InventarioPage,
      visibility: "private"
    },
    {
      path: "*",
      element: NotFound,
      visibility: "public",
    },
  ],
};
