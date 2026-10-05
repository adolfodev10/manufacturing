export type ExportFormat = "csv" | "xlsx" | "pdf" | "json";

export type ImportEntity =
  | "products"
  | "estoque"
  | "clients"
  | "fornecedores"
  | "users"
  | "materias_primas"
  | "categorias"
  | "dividas"
  | "faturas"
  | "vendas"
  | "caixa"
  | "compras"
  | "producoes"
  | "formulas"
  | "logs";

export interface ExportColumn<T = any> {
  key: keyof T | string;
  label: string;
  formatter?: (value: any, row: T) => string;
}

export interface ExportOptions {
  entity: ImportEntity;
  format: ExportFormat;
  columns?: string[];
  filters?: Record<string, any>;
  dateRange?: { from: string; to: string };
  includeHeaders?: boolean;
}

export interface ImportOptions {
  entity: ImportEntity;
  file: File;
  mode: "insert" | "upsert" | "update";
  skipErrors?: boolean;
  dryRun?: boolean;
}

export interface ImportRowError {
  row: number;
  field: string;
  value: any;
  message: string;
}

export interface ImportResult {
  success: boolean;
  totalRows: number;
  inserted: number;
  updated: number;
  skipped: number;
  errors: ImportRowError[];
  preview?: any[];
}

export interface ImportPreview {
  headers: string[];
  rows: Record<string, any>[];
  totalRows: number;
  columnMapping: Record<string, string>;
  validationErrors: ImportRowError[];
}

// Definição de colunas por entidade
export const ENTITY_SCHEMAS: Record<ImportEntity, {
  label: string;
  requiredColumns: string[];
  allColumns: ExportColumn[];
  requiredRoles: string[];
  supportsImport: boolean;
  supportsExport: boolean;
}> = {
  products: {
    label: "Produtos",
    requiredColumns: ["id_product", "name_product", "price", "quantity"],
    requiredRoles: ["ADMINISTRADOR", "GERENTE"],
    supportsImport: true,
    supportsExport: true,
    allColumns: [
      { key: "id_product", label: "ID" },
      { key: "name_product", label: "Nome" },
      { key: "category", label: "Categoria" },
      { key: "categoriaId", label: "Categoria ID" },
      { key: "preco_compra", label: "Preço Compra" },
      { key: "price", label: "Preço Venda" },
      { key: "quantity", label: "Quantidade" },
      { key: "date_validate", label: "Validade" },
      { key: "estado", label: "Estado" },
      { key: "created_at", label: "Criado em" },
      { key: "updated_at", label: "Atualizado em" },
    ],
  },
  clients: {
    label: "Clientes",
    requiredColumns: ["name", "telefone"],
    requiredRoles: ["ADMINISTRADOR", "GERENTE"],
    supportsImport: true,
    supportsExport: true,
    allColumns: [
      { key: "id_client", label: "ID" },
      { key: "name", label: "Nome" },
      { key: "telefone", label: "Telefone" },
      { key: "nif", label: "NIF" },
      { key: "created_at", label: "Criado em" },
    ],
  },
  // ... podes adicionar as restantes
} as any;