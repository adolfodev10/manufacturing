import { useState } from "react";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  FileText, FileSpreadsheet, FileJson, Download, LoaderCircle, CheckSquare, Square,
} from "lucide-react";
import { useExport } from "@/hooks/useImportExport";
import type { ExportFormat, ImportEntity } from "@/interfaces/routes/importExport";
import { ENTITY_SCHEMAS } from "@/interfaces/routes/importExport";

interface ExportModalProps {
  open: boolean;
  onClose: () => void;
  entity: ImportEntity;
  totalRecords?: number;
}

const FORMAT_OPTIONS: { value: ExportFormat; label: string; icon: any; color: string }[] = [
  { value: "xlsx", label: "Excel (.xlsx)", icon: FileSpreadsheet, color: "text-green-600" },
  { value: "csv", label: "CSV (.csv)", icon: FileText, color: "text-blue-600" },
  { value: "pdf", label: "PDF (.pdf)", icon: FileText, color: "text-red-600" },
  { value: "json", label: "JSON (.json)", icon: FileJson, color: "text-yellow-600" },
];

export function ExportModal({ open, onClose, entity, totalRecords }: ExportModalProps) {
  const schema = ENTITY_SCHEMAS[entity];
  const [format, setFormat] = useState<ExportFormat>("xlsx");
  const [selectedColumns, setSelectedColumns] = useState<string[]>(
    schema.allColumns.map((c) => c.key as string),
  );
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const exportMutation = useExport();

  const toggleColumn = (key: string) => {
    setSelectedColumns((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );
  };

  const toggleAll = () => {
    const allKeys = schema.allColumns.map((c) => c.key as string);
    setSelectedColumns((prev) => (prev.length === allKeys.length ? [] : allKeys));
  };

  const handleExport = async () => {
    if (format === "pdf") {
      // Tratamento especial — chamar o PDF do frontend
      // Aqui podes reutilizar a lógica do VisualizarProdutosModal
      await exportMutation.mutateAsync({
        entity,
        format: "pdf",
        columns: selectedColumns,
        dateRange: dateFrom && dateTo ? { from: dateFrom, to: dateTo } : undefined,
      });
    } else {
      await exportMutation.mutateAsync({
        entity,
        format,
        columns: selectedColumns,
        dateRange: dateFrom && dateTo ? { from: dateFrom, to: dateTo } : undefined,
      });
    }
    onClose();
  };

  const allSelected = selectedColumns.length === schema.allColumns.length;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[560px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Download className="w-5 h-5 text-green-600" />
            Exportar {schema.label}
          </DialogTitle>
          <DialogDescription>
            {totalRecords !== undefined && (
              <span>{totalRecords} registo(s) disponível(is) para exportação</span>
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-4">
          {/* Formato */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Formato do ficheiro</Label>
            <div className="grid grid-cols-2 gap-2">
              {FORMAT_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const isActive = format === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setFormat(opt.value)}
                    className={`flex items-center gap-2 p-3 rounded-lg border-2 transition-all ${
                      isActive
                        ? "border-violet-500 bg-violet-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${opt.color}`} />
                    <span className="text-sm font-medium">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Filtro de datas */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Período (opcional)</Label>
            <div className="grid grid-cols-2 gap-3">
              <Input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                placeholder="De"
              />
              <Input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                placeholder="Até"
              />
            </div>
          </div>

          {/* Colunas */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium">
                Colunas a exportar ({selectedColumns.length}/{schema.allColumns.length})
              </Label>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={toggleAll}
                className="h-7 text-xs"
              >
                {allSelected ? (
                  <><Square className="w-3 h-3 mr-1" /> Desmarcar tudo</>
                ) : (
                  <><CheckSquare className="w-3 h-3 mr-1" /> Marcar tudo</>
                )}
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto border rounded-lg p-3 bg-gray-50">
              {schema.allColumns.map((col) => {
                const checked = selectedColumns.includes(col.key as string);
                return (
                  <label
                    key={col.key as string}
                    className="flex items-center gap-2 text-sm cursor-pointer hover:bg-white p-1 rounded"
                  >
                    <Checkbox
                      checked={checked}
                      onCheckedChange={() => toggleColumn(col.key as string)}
                    />
                    <span>{col.label}</span>
                  </label>
                );
              })}
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose} disabled={exportMutation.isPending}>
            Cancelar
          </Button>
          <Button
            onClick={handleExport}
            disabled={exportMutation.isPending || selectedColumns.length === 0}
            className="bg-green-600 hover:bg-green-700 text-white"
          >
            {exportMutation.isPending ? (
              <><LoaderCircle className="w-4 h-4 mr-2 animate-spin" /> A exportar...</>
            ) : (
              <><Download className="w-4 h-4 mr-2" /> Exportar {format.toUpperCase()}</>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}