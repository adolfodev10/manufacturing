import * as XLSX from "xlsx";
import { format } from "date-fns";
import { toast } from "sonner";
import { getFormattedDate, getDateTime } from "./helpers";
import { FaturaLocal, ProductTotal, RelatorioSemanalData } from "./type";

// ============================================================
// EXCEL EXPORT — genérico
// ============================================================

export const exportToExcel = (
    data: Record<string, any>[],
    fileName: string,
    sheetName = "Dados"
) => {
    if (!data || data.length === 0) {
        toast.error("Sem dados para exportar");
        return;
    }
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
    XLSX.writeFile(
        workbook,
        `${fileName}_${format(new Date(), "yyyyMMdd_HHmm")}.xlsx`
    );
    toast.success("Excel exportado com sucesso!");
};

// ============================================================
// EXCEL EXPORT — Vendas
// ============================================================

export const exportVendasToExcel = (
    produtos: ProductTotal[],
    operadorNome: string
) => {
    if (!produtos || produtos.length === 0) {
        toast.error("Sem vendas para exportar");
        return;
    }

    const rows = produtos.map((p, i) => ({
        "#": i + 1,
        Operador: p.user?.name || p.operador_nome || p.operador || operadorNome,
        Produto: p.name_product || "—",
        Categoria: p.category || "—",
        "Preço Unit. (Kz)": Number(p.price) || 0,
        Qtd: Number(p.quantity) || 0,
        "Total (Kz)": (Number(p.price) || 0) * (Number(p.quantity) || 0),
        Validade: p.date_validate ? getFormattedDate(p.date_validate) : "—",
        "Vendido em": p.created_at ? getDateTime(p.created_at) : "—",
    }));

    exportToExcel(rows, "Relatorio_Vendas", "Vendas");
};

// ============================================================
// EXCEL EXPORT — Semanal / Mensal
// ============================================================

export const exportSemanalToExcel = (
    dados: RelatorioSemanalData[],
    periodo: string
) => {
    if (!dados || dados.length === 0) {
        toast.error("Sem dados para exportar");
        return;
    }

    const rows = dados.map((d) => ({
        Dia: d.day,
        Data: d.date,
        "Nº Vendas": d.calls,
        "Meta Vendas": d.targetCalls,
        "Taxa (%)": d.salesRate,
        "Receita (Kz)": d.revenue,
        "Meta Receita (Kz)": d.targetRevenue,
    }));

    exportToExcel(rows, `Relatorio_Semanal_${periodo}`, "Semanal");
};

// ============================================================
// EXCEL EXPORT — Faturas / SAF-T
// ============================================================

export const exportFaturasToExcel = (faturas: FaturaLocal[]) => {
    if (!faturas || faturas.length === 0) {
        toast.error("Sem faturas para exportar");
        return;
    }

    const rows = faturas.map((f, i) => ({
        "#": i + 1,
        Número: f.numero,
        "Data Emissão": getDateTime(f.dataEmissao),
        Cliente: f.cliente.nome,
        NIF: f.cliente.nif || "—",
        "Subtotal (Kz)": f.totais.semImpostos,
        "Impostos (Kz)": f.totais.impostos,
        "Total (Kz)": f.totais.totalPagar,
        "Forma Pagamento": f.formaPagamento,
        Operador: f.operador,
        Status: f.status,
    }));

    exportToExcel(rows, "Faturas", "Faturas");
};

// ============================================================
// IMPORTAÇÃO — Excel → Objectos
// ============================================================

export const importFromExcel = <T = any>(
    file: File,
    onData: (rows: T[]) => void
) => {
    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const data = new Uint8Array(e.target?.result as ArrayBuffer);
            const workbook = XLSX.read(data, { type: "array" });
            const sheetName = workbook.SheetNames[0];
            const sheet = workbook.Sheets[sheetName];
            const rows = XLSX.utils.sheet_to_json<T>(sheet);
            onData(rows);
            toast.success(`${rows.length} linhas importadas do Excel`);
        } catch (err) {
            console.error(err);
            toast.error("Erro ao ler o ficheiro Excel");
        }
    };
    reader.readAsArrayBuffer(file);
};