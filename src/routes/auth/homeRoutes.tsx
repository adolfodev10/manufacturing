import { Backups } from "@/pages/backups";
import { Clientes } from "@/pages/clientes";
import { Configuracoes } from "@/pages/configuracoes";
import { Estoque } from "@/pages/estoque";
import { Home } from "@/pages/home";
import { HomeLayout } from "@/pages/layout/homeLayout";
import { Logs } from "@/pages/logs";
import { NotFound } from "@/pages/not-found";
import { Permissoes } from "@/pages/permissoes";
import { Produtos } from "@/pages/produtos";
import { Relatorios } from "@/pages/relatorios";
import { Usuarios } from "@/pages/usuarios";
import { Vendas } from "@/pages/venda";

export const HomesRoutes: IRouteProps = {
  path: "/",
  element: HomeLayout,
  visibility: "private",
  children: [
    {
      path: "/",
      element: Home,
      visibility: "private",
    },
    {
      path: "/venda",
      element: Vendas,
      visibility: "private",
    },
    {
        path: "/clientes",
      element: Clientes,
      visibility: "private",
    },
    {
      path: "/produtos",
      element: Produtos,
      visibility: "private",
    },
    {
      path: "/usuarios",
      element: Usuarios,
      visibility: "private",
    },
    {
      path: "/estoque",
      element: Estoque,
      visibility: "private",
    },
    {
      path: "/relatorios",
      element: Relatorios,
      visibility: "private",
    },
    {
      path: "/logs",
      element: Logs,
      visibility: "private",
    },
    {
      path: "/backups",
      element: Backups,
      visibility: "private",
    },
    {
      path: "/permissoes",
      element: Permissoes,
      visibility: "private",
    },
    {
      path: "/configuracoes",
      element: Configuracoes,
      visibility: "private",
    },
    {
      path: "*",
      element: NotFound,
      visibility: "public",
    },
  ],
};
