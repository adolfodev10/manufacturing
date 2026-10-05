import * as XLSX from "xlsx";
import type { ImportRowError } from "@/interfaces/routes/importExport";

/* ============================
   PARSERS
   ============================ */

export async function parseFile(file: File): Promise<{ headers: string[]; rows: Record<string, any>[] }> {
  const ext = file.name.split(".").pop()?.toLowerCase();

  if (ext === "csv") {
    const text = await file.text();
    const workbook = XLSX.read(text, { type: "string" });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    if (!sheet) return { headers: [], rows: [] };

    const data = XLSX.utils.sheet_to_json<any[]>(sheet, { header: 1, defval: "" });
    const headers = (data.shift() || []).map(String);
    const rows = data
      .filter((row) => row.some((value) => String(value).trim() !== ""))
      .map((values) => Object.fromEntries(headers.map((header, index) => [header, values[index] ?? ""])));
    return { headers, rows };
  }

  if (ext === "xlsx" || ext === "xls") {
    const buffer = await file.arrayBuffer();
    const wb = XLSX.read(buffer, { type: "array" });
    const sheet = wb.Sheets[wb.SheetNames[0]];
    const json = XLSX.utils.sheet_to_json<Record<string, any>>(sheet, { defval: "" });
    const headers = json.length > 0 ? Object.keys(json[0]) : [];
    return { headers, rows: json };
  }

  if (ext === "json") {
    const text = await file.text();
    const json = JSON.parse(text);
    const rows = Array.isArray(json) ? json : [json];
    const headers = rows.length > 0 ? Object.keys(rows[0]) : [];
    return { headers, rows };
  }

  throw new Error(`Formato não suportado: .${ext}`);
}

/* ============================
   VALIDAÇÃO
   ============================ */

export function validateRows(
  rows: Record<string, any>[],
  requiredColumns: string[],
  columnMapping: Record<string, string>,
): ImportRowError[] {
  const errors: ImportRowError[] = [];

  rows.forEach((row, index) => {
    const rowNumber = index + 2; // +2 = header + 1-based

    requiredColumns.forEach((required) => {
      const mappedKey = columnMapping[required] || required;
      const value = row[mappedKey];

      if (value === undefined || value === null || String(value).trim() === "") {
        errors.push({
          row: rowNumber,
          field: required,
          value,
          message: `Campo obrigatório "${required}" em falta`,
        });
      }
    });

    // Validações específicas de products
    if (columnMapping["price"] || row["price"]) {
      const price = parseFloat(row[columnMapping["price"] || "price"]);
      if (isNaN(price) || price < 0) {
        errors.push({
          row: rowNumber,
          field: "price",
          value: row["price"],
          message: "Preço inválido (deve ser número >= 0)",
        });
      }
    }
  });

  return errors;
}

/* ============================
   AUTO-MAPPING (fuzzy)
   ============================ */

export function autoMapColumns(
  fileHeaders: string[],
  entityColumns: string[],
): Record<string, string> {
  const mapping: Record<string, string> = {};

  const normalize = (s: string) =>
    s.toLowerCase().replace(/[\s_-]/g, "").trim();

  entityColumns.forEach((entityCol) => {
    const match = fileHeaders.find(
      (h) => normalize(h) === normalize(entityCol),
    );
    if (match) mapping[entityCol] = match;
  });

  return mapping;
}

/* ============================
   DOWNLOAD HELPERS
   ============================ */

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function buildExportFilename(entity: string, format: string) {
  const date = new Date().toISOString().split("T")[0];
  return `${entity}_${date}.${format}`;
}

export function rowsToCSV(rows: Record<string, any>[], headers: string[]): string {
  const worksheet = XLSX.utils.json_to_sheet(rows, { header: headers });
  return XLSX.utils.sheet_to_csv(worksheet);
}

export function rowsToXLSX(rows: Record<string, any>[], headers: string[]): Blob {
  const ws = XLSX.utils.json_to_sheet(rows, { header: headers });
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Dados");
  const buf = XLSX.write(wb, { bookType: "xlsx", type: "array" });
  return new Blob([buf], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
}

/* ============================
   TEMPLATE GENERATOR
   ============================ */

export function generateTemplate(
  entity: string,
  columns: { key: string; label: string }[],
  format: "csv" | "xlsx" = "xlsx",
) {
  const sample = columns.reduce((acc, c) => {
    acc[c.key] = `<${c.label}>`;
    return acc;
  }, {} as Record<string, string>);

  const headers = columns.map((c) => c.key);

  if (format === "xlsx") {
    const blob = rowsToXLSX([sample], headers);
    downloadBlob(blob, `template_${entity}.xlsx`);
  } else {
    const csv = rowsToCSV([sample], headers);
    downloadBlob(new Blob([csv], { type: "text/csv" }), `template_${entity}.csv`);
  }
}