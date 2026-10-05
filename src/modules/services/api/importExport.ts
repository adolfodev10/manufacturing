import type {
  ExportOptions,
  ImportOptions,
  ImportResult,
  ImportPreview,
} from "@/interfaces/routes/importExport";
import {
  parseFile,
  validateRows,
  autoMapColumns,
} from "@/lib/importExportUtils";
import { ENTITY_SCHEMAS } from "@/interfaces/routes/importExport";

const USE_MOCK = true; // 👈 muda para false quando tiveres backend

/* ============================
   MOCK DATA
   ============================ */

const MOCK_ROWS: Record<string, any[]> = {
  products: [
    { id_product: "P001", name_product: "Arroz 1kg", category: "Alimentos", preco_compra: "800", price: "1200", quantity: "50", date_validate: "2025-12-31" },
    { id_product: "P002", name_product: "Feijão 500g", category: "Alimentos", preco_compra: "400", price: "700", quantity: "30", date_validate: "2025-10-15" },
    { id_product: "P003", name_product: "Óleo 1L", category: "Alimentos", preco_compra: "900", price: "1500", quantity: "20", date_validate: "2026-03-20" },
  ],
  clients: [
    { id_client: "C001", name: "João Silva", telefone: "+244923456789", nif: "5001234567" },
    { id_client: "C002", name: "Maria Santos", telefone: "+244923456790", nif: "5001234568" },
  ],
  estoque: [
    { id_estoque: "E001", name: "Arroz 1kg", quantity: "100", price: "1200", category: "Alimentos" },
  ],
};

/* ============================
   EXPORT (MOCK + REAL)
   ============================ */

export async function exportData(options: ExportOptions): Promise<Blob> {
  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 800)); // simula latência
    const rows = MOCK_ROWS[options.entity] || [];

    if (options.format === "csv") {
      const { rowsToCSV } = await import("@/lib/importExportUtils");
      const headers = Object.keys(rows[0] || {});
      const csv = rowsToCSV(rows, headers);
      return new Blob([csv], { type: "text/csv" });
    }

    if (options.format === "xlsx") {
      const { rowsToXLSX } = await import("@/lib/importExportUtils");
      const headers = Object.keys(rows[0] || {});
      return rowsToXLSX(rows, headers);
    }

    if (options.format === "json") {
      return new Blob([JSON.stringify(rows, null, 2)], { type: "application/json" });
    }

    if (options.format === "pdf") {
      // PDF é gerado no frontend com jsPDF (ver ExportModal)
      throw new Error("PDF_USE_FRONTEND");
    }
  }

  // 🔌 BACKEND REAL
  const response = await fetch(`/api/export/${options.entity}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(options),
  });

  if (!response.ok) throw new Error("Erro ao exportar dados");
  return response.blob();
}

/* ============================
   IMPORT PREVIEW (MOCK + REAL)
   ============================ */

export async function previewImport(entity: string, file: File): Promise<ImportPreview> {
  const schema = ENTITY_SCHEMAS[entity as keyof typeof ENTITY_SCHEMAS];
  const { headers, rows } = await parseFile(file);

  const allColumnKeys = schema.allColumns.map((c) => c.key as string);
  const columnMapping = autoMapColumns(headers, allColumnKeys);
  const validationErrors = validateRows(rows, schema.requiredColumns, columnMapping);

  return {
    headers,
    rows: rows.slice(0, 20), // preview das primeiras 20
    totalRows: rows.length,
    columnMapping,
    validationErrors,
  };
}

/* ============================
   IMPORT (MOCK + REAL)
   ============================ */

export async function importData(options: ImportOptions): Promise<ImportResult> {
  if (USE_MOCK) {
    const preview = await previewImport(options.entity, options.file);
    await new Promise((r) => setTimeout(r, 1200));

    if (options.dryRun) {
      return {
        success: preview.validationErrors.length === 0,
        totalRows: preview.totalRows,
        inserted: 0,
        updated: 0,
        skipped: preview.totalRows,
        errors: preview.validationErrors,
        preview: preview.rows,
      };
    }

    // Simula sucesso parcial
    const inserted = preview.totalRows - preview.validationErrors.length;
    return {
      success: true,
      totalRows: preview.totalRows,
      inserted: options.mode === "insert" ? inserted : 0,
      updated: options.mode === "upsert" ? inserted : 0,
      skipped: preview.validationErrors.length,
      errors: preview.validationErrors,
    };
  }

  // 🔌 BACKEND REAL
  const formData = new FormData();
  formData.append("file", options.file);
  formData.append("entity", options.entity);
  formData.append("mode", options.mode);
  formData.append("dryRun", String(options.dryRun ?? false));
  formData.append("skipErrors", String(options.skipErrors ?? false));

  const response = await fetch(`/api/import/${options.entity}`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) throw new Error("Erro ao importar dados");
  return response.json();
}

export const importExportRoutes = {
  export: exportData,
  preview: previewImport,
  import: importData,
};