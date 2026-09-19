import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { REPORT_CSS } from "./report-styles";

export const EMPRESA = {
  nome: "EKO - COMÉRCIO GERAL (SU), LDA",
  endereco1: "Rua Bairro Tala Hady, Nº A",
  endereco2: "Município do Cazenga — LUANDA, ANGOLA",
  telefone: "+244 923 456 789",
  email: "eko.comercial@eko.ao",
  nif: "5003862524",
};

const moneyFull = (v: number) =>
  Number(v || 0).toLocaleString("pt-PT", {
    style: "currency",
    currency: "AOA",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const money = (v: number) =>
  Number(v || 0).toLocaleString("pt-PT", {
    style: "currency",
    currency: "AOA",
    maximumFractionDigits: 0,
  });

export function printHeader(docType: string, refId: string, emittedAt: string) {
  return `
    <div class="header">
      <div class="header-left">
        <div class="company-name">${EMPRESA.nome}</div>
        <div class="company-meta">
          <div>${EMPRESA.endereco1}</div>
          <div>${EMPRESA.endereco2}</div>
          <div class="row">
            <span><span class="label">Telefone:</span> <strong>${EMPRESA.telefone}</strong></span>
            <span><span class="label">Email:</span> <strong>${EMPRESA.email}</strong></span>
            <span><span class="label">NIF:</span> <strong>${EMPRESA.nif}</strong></span>
          </div>
        </div>
      </div>
      <div class="header-right">
        <div class="doc-type">${docType}</div>
        <div class="doc-ref">${refId}</div>
        <div class="doc-date">Emitido em ${emittedAt}</div>
      </div>
    </div>`;
}

export function printFooter(emittedAt: string) {
  return `
    <div class="footer">
      <div class="footer-left">
        Relatório gerado automaticamente pelo sistema EKO<br>
        Versão 1.0.0 &nbsp;·&nbsp; ${emittedAt}
      </div>
      <div class="footer-right">
        <div class="signature-line"></div>
        <div class="signature-label">Assinatura do Responsável</div>
      </div>
    </div>
    <div class="footer-legal">
      Documento emitido por ${EMPRESA.nome} &nbsp;·&nbsp; NIF: ${EMPRESA.nif} &nbsp;·&nbsp; Página 1 de 1
    </div>`;
}

export function wrapHtml(title: string, body: string) {
  return `<!DOCTYPE html>
<html lang="pt">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <style>${REPORT_CSS}</style>
</head>
<body>
  <div class="doc">${body}</div>
</body>
</html>`;
}

export interface VendasPrintInput {
  grouped: Record<string, any[]>;
  totals: { vendas: number; receita: number; itens: number; ticketMedio: number };
  periodLabel: string;
  operator: string;
  getOperadorNome: (v: any) => string;
}

export function buildVendasHtml(input: VendasPrintInput) {
  const { grouped, totals, periodLabel, operator, getOperadorNome } = input;
  const emittedAt = format(new Date(), "dd/MM/yyyy 'às' HH:mm");
  const refId = format(new Date(), "yyyyMMddHHmm");

  const fmtDate = (d: string | Date) => {
    const date = typeof d === "string" ? new Date(d) : d;
    return format(date, "dd/MM/yyyy");
  };
  const fmtDateTime = (d: string | Date) => {
    const date = typeof d === "string" ? new Date(d) : d;
    return format(date, "dd/MM/yyyy HH:mm");
  };
  const parseMoney = (v: any) => parseFloat(String(v ?? 0)) || 0;

  const tableRows = Object.entries(grouped)
    .sort(([a], [b]) => (a < b ? 1 : -1))
    .map(([date, group]) => {
      const groupTotal = group.reduce(
        (acc, p) => acc + parseMoney(p.price) * parseMoney(p.quantity),
        0,
      );
      const header = `
        <tr class="group-header">
          <td colspan="7">
            <span class="group-date">${fmtDate(date)}</span>
            <span class="group-info">${group.length} ${group.length === 1 ? "venda" : "vendas"} &nbsp;·&nbsp; ${moneyFull(groupTotal)}</span>
          </td>
        </tr>`;

      const rows = group
        .map(
          (p) => `
          <tr>
            <td class="cell-op">${getOperadorNome(p)}</td>
            <td class="cell-prod">${p.name_product || "—"}</td>
            <td class="cell-cat">${p.category || "—"}</td>
            <td class="cell-money">${moneyFull(parseMoney(p.price))}</td>
            <td class="cell-num">${p.quantity}</td>
            <td class="cell-date">${p.date_validate ? fmtDate(p.date_validate) : "—"}</td>
            <td class="cell-date">${p.created_at ? fmtDateTime(p.created_at) : "—"}</td>
          </tr>`,
        )
        .join("");

      return header + rows;
    })
    .join("");

  const productCount: Record<string, { name: string; qty: number; revenue: number }> = {};
  for (const group of Object.values(grouped)) {
    for (const p of group) {
      const key = p.name_product || "—";
      if (!productCount[key]) productCount[key] = { name: key, qty: 0, revenue: 0 };
      productCount[key].qty += parseMoney(p.quantity);
      productCount[key].revenue += parseMoney(p.price) * parseMoney(p.quantity);
    }
  }
  const topProducts = Object.values(productCount)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);
  const topRows = topProducts
    .map(
      (p, i) => `
      <tr>
        <td class="cell-rank">${i + 1}</td>
        <td class="cell-prod">${p.name}</td>
        <td class="cell-num">${p.qty}</td>
        <td class="cell-money">${moneyFull(p.revenue)}</td>
      </tr>`,
    )
    .join("");

  const body = `
    ${printHeader("Relatório de Vendas", refId, emittedAt)}

    <div class="title">
      <h1>Relatório de Vendas</h1>
      <div class="subtitle">${periodLabel}</div>
      <div class="scope">Moeda: AOA (Kwanza) &nbsp;·&nbsp; Operador: ${operator}</div>
    </div>

    <div class="metrics cols-4">
      <div class="metric"><span class="label">Total de Vendas</span><span class="value">${totals.vendas}</span></div>
      <div class="metric"><span class="label">Receita Total</span><span class="value">${money(totals.receita)}</span></div>
      <div class="metric"><span class="label">Itens Vendidos</span><span class="value">${totals.itens}</span></div>
      <div class="metric"><span class="label">Ticket Médio</span><span class="value">${money(totals.ticketMedio)}</span></div>
    </div>

    ${
      topProducts.length > 0
        ? `
        <div class="section-label">Top 5 Produtos Mais Vendidos</div>
        <table class="top-table">
          <thead><tr>
            <th class="center" style="width:8%">#</th>
            <th>Produto</th>
            <th class="center" style="width:15%">Quantidade</th>
            <th class="right" style="width:25%">Receita</th>
          </tr></thead>
          <tbody>${topRows}</tbody>
        </table>`
        : ""
    }

    <div class="section-label">Detalhe de Vendas</div>
    <table>
      <thead><tr>
        <th style="width:14%">Operador</th>
        <th style="width:26%">Produto</th>
        <th style="width:13%">Categoria</th>
        <th class="right" style="width:14%">Preço</th>
        <th class="center" style="width:8%">Qtd</th>
        <th style="width:12%">Validade</th>
        <th style="width:13%">Vendido em</th>
      </tr></thead>
      <tbody>${tableRows}</tbody>
    </table>

    ${printFooter(emittedAt)}`;

  return wrapHtml(`Relatório de Vendas ${refId}`, body);
}

export interface SemanalPrintInput {
  rows: Array<{
    label: string;
    date: string;
    isoDate: string;
    calls: number;
    targetCalls: number;
    salesRate: number;
    revenue: number;
    targetRevenue: number;
  }>;
  totals: {
    sales: number;
    revenue: number;
    averageDaily: number;
    ticketMedio: number;
    daysWithSales: number;
  };
  totalItens: number;
  weekStart: Date;
}

export function buildSemanalHtml(input: SemanalPrintInput) {
  const { rows, totals, totalItens, weekStart } = input;
  const emittedAt = format(new Date(), "dd/MM/yyyy 'às' HH:mm");
  const refId = format(weekStart, "yyyyMMdd");
  const weekNumber = format(weekStart, "w");
  const weekStartStr = format(weekStart, "dd 'de' MMMM 'de' yyyy", { locale: ptBR });
  const weekEndStr = format(new Date(weekStart.getTime() + 6 * 86400000), "dd 'de' MMMM 'de' yyyy", { locale: ptBR });
  const today = format(new Date(), "dd/MM/yyyy");

  const tableRows = rows
    .map((day) => {
      const isToday = day.date === today;
      return `
      <tr class="${isToday ? "row-today" : ""}">
        <td class="cell-day">${day.label}</td>
        <td class="cell-date">${day.date}</td>
        <td class="cell-num">${day.calls}</td>
        <td class="cell-num cell-muted">${day.targetCalls}</td>
        <td class="cell-num">${day.salesRate}%</td>
        <td class="cell-money">${moneyFull(day.revenue)}</td>
        <td class="cell-money cell-muted">${moneyFull(day.targetRevenue)}</td>
      </tr>`;
    })
    .join("");

  const perfGrid = rows
    .map((day) => {
      const isToday = day.date === today;
      const short = day.label ? day.label.substring(0, 3).toUpperCase() : "—";
      return `
      <div class="perf-item ${isToday ? "perf-today" : ""}">
        <div class="perf-day">${short}</div>
        <div class="perf-count">${day.calls}</div>
        <div class="perf-rev">${money(day.revenue)}</div>
      </div>`;
    })
    .join("");

  const bestDay = rows.reduce(
    (best, day) => (day.revenue > best.revenue ? day : best),
    rows[0],
  );

  const body = `
    ${printHeader("Relatório Semanal", refId, emittedAt)}

    <div class="title">
      <h1>Relatório de Vendas — Semana ${weekNumber}</h1>
      <div class="subtitle">${weekStartStr} a ${weekEndStr}</div>
      <div class="scope">Período de análise: 7 dias &nbsp;·&nbsp; Moeda: AOA (Kwanza)</div>
    </div>

    <div class="metrics cols-5">
      <div class="metric"><span class="label">Vendas</span><span class="value">${totals.sales}</span></div>
      <div class="metric"><span class="label">Média / Dia</span><span class="value">${totals.averageDaily.toFixed(1)}</span></div>
      <div class="metric"><span class="label">Receita Total</span><span class="value">${money(totals.revenue)}</span></div>
      <div class="metric"><span class="label">Ticket Médio</span><span class="value">${money(totals.ticketMedio)}</span></div>
      <div class="metric"><span class="label">Taxa</span><span class="value">${totals.sales > 0 ? "100%" : "0%"}</span></div>
    </div>

    <div class="section-label">Detalhe Diário</div>
    <table>
      <thead><tr>
        <th>Dia</th><th>Data</th>
        <th class="center">Vendas</th><th class="center">Meta</th><th class="center">Taxa</th>
        <th class="right">Receita</th><th class="right">Meta Receita</th>
      </tr></thead>
      <tbody>${tableRows}</tbody>
      <tfoot><tr>
        <td colspan="2" class="right">TOTAL DO PERÍODO</td>
        <td class="center">${totals.sales}</td>
        <td class="center cell-muted">—</td>
        <td class="center cell-muted">—</td>
        <td class="right">${moneyFull(totals.revenue)}</td>
        <td class="right cell-muted">—</td>
      </tr></tfoot>
    </table>

    <div class="section-label">Desempenho Diário</div>
    <div class="perf-grid">${perfGrid}</div>

    <div class="details-grid">
      <div class="detail-box">
        <div class="title">Resumo do Período</div>
        <div class="detail-row"><span class="label">Dias com vendas</span><span class="value">${totals.daysWithSales} / 7</span></div>
        <div class="detail-row"><span class="label">Melhor dia</span><span class="value">${bestDay?.label ?? "—"}</span></div>
        <div class="detail-row"><span class="label">Total de produtos</span><span class="value">${totalItens}</span></div>
        <div class="detail-row"><span class="label">Vendas totais</span><span class="value">${totals.sales}</span></div>
      </div>
      <div class="detail-box">
        <div class="title">Responsável</div>
        <div class="detail-row"><span class="label">Sistema</span><span class="value">EKO v1.0.0</span></div>
        <div class="detail-row"><span class="label">Emitido por</span><span class="value">${EMPRESA.nome}</span></div>
        <div class="detail-row"><span class="label">Status</span><span class="value">Válido</span></div>
      </div>
    </div>

    ${printFooter(emittedAt)}`;

  return wrapHtml(`Relatório Semanal ${refId}`, body);
}