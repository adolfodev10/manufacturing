import { useState, useRef } from "react";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Upload, FileUp, LoaderCircle, AlertTriangle, CheckCircle2, X, Download,
  FileSpreadsheet, Table,
} from "lucide-react";
import { useImport, useImportPreview } from "@/hooks/useImportExport";
import type { ImportEntity, ImportPreview } from "@/interfaces/routes/importExport";
import { ENTITY_SCHEMAS } from "@/interfaces/routes/importExport";
import { generateTemplate } from "@/lib/importExportUtils";

interface ImportModalProps {
  open: boolean;
  onClose: () => void;
  entity: ImportEntity;
}

export function ImportModal({ open, onClose, entity }: ImportModalProps) {
  const schema = ENTITY_SCHEMAS[entity];
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [mode, setMode] = useState<"insert" | "upsert" | "update">("insert");
  const [preview, setPreview] = useState<ImportPreview | null>(null);

  const previewMutation = useImportPreview();
  const importMutation = useImport();

  const handleFile = async (f: File) => {
    setFile(f);
    const result = await previewMutation.mutateAsync({ entity, file: f });
    setPreview(result);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  };

  const handleConfirm = async () => {
    if (!file) return;
    await importMutation.mutateAsync({
      entity,
      file,
      mode,
      skipErrors: false,
      dryRun: false,
    });
    handleClose();
  };

  const handleClose = () => {
    setFile(null);
    setPreview(null);
    onClose();
  };

  const reset = () => {
    setFile(null);
    setPreview(null);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Upload className="w-5 h-5 text-blue-600" />
            Importar {schema.label}
          </DialogTitle>
          <DialogDescription>
            Carregue um ficheiro CSV, Excel ou JSON com os dados
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-4">
          {/* Download template */}
          <div className="flex items-center justify-between bg-blue-50 border border-blue-200 rounded-lg p-3">
            <div className="flex items-center gap-2 text-sm text-blue-700">
              <FileSpreadsheet className="w-4 h-4" />
              <span>Não tem o modelo? Descarregue o template.</span>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => generateTemplate(
                entity,
                schema.allColumns.map(({ key, label }) => ({ key: String(key), label })),
                "xlsx",
              )}
              className="border-blue-300 text-blue-700 hover:bg-blue-100"
            >
              <Download className="w-3 h-3 mr-1" /> Template
            </Button>
          </div>

          {/* Upload area */}
          {!file ? (
            <div
              onDrop={handleDrop}
              onDragOver={(e) => e.preventDefault()}
              onClick={() => inputRef.current?.click()}
              className="border-2 border-dashed border-gray-300 rounded-lg p-10 text-center cursor-pointer hover:border-violet-400 hover:bg-violet-50 transition"
            >
              <FileUp className="w-10 h-10 text-gray-400 mx-auto mb-3" />
              <p className="text-sm font-medium text-gray-700">
                Arraste o ficheiro aqui ou clique para selecionar
              </p>
              <p className="text-xs text-gray-500 mt-1">CSV, XLSX, XLS ou JSON • máx 10MB</p>
              <input
                ref={inputRef}
                type="file"
                accept=".csv,.xlsx,.xls,.json"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
              />
            </div>
          ) : (
            <div className="space-y-4">
              {/* File info */}
              <div className="flex items-center justify-between bg-gray-50 border rounded-lg p-3">
                <div className="flex items-center gap-2">
                  <FileSpreadsheet className="w-5 h-5 text-green-600" />
                  <div>
                    <p className="text-sm font-medium">{file.name}</p>
                    <p className="text-xs text-gray-500">
                      {(file.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                </div>
                <Button variant="ghost" size="sm" onClick={reset}>
                  <X className="w-4 h-4" />
                </Button>
              </div>

              {/* Preview */}
              {previewMutation.isPending && (
                <div className="flex items-center justify-center py-8">
                  <LoaderCircle className="w-6 h-6 animate-spin text-violet-600" />
                </div>
              )}

              {preview && (
                <>
                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-2">
                    <div className="text-center p-3 bg-violet-50 rounded-lg">
                      <p className="text-xs text-gray-600">Total</p>
                      <p className="text-lg font-bold text-violet-700">{preview.totalRows}</p>
                    </div>
                    <div className="text-center p-3 bg-green-50 rounded-lg">
                      <p className="text-xs text-gray-600">Válidas</p>
                      <p className="text-lg font-bold text-green-700">
                        {preview.totalRows - preview.validationErrors.length}
                      </p>
                    </div>
                    <div className="text-center p-3 bg-red-50 rounded-lg">
                      <p className="text-xs text-gray-600">Erros</p>
                      <p className="text-lg font-bold text-red-700">{preview.validationErrors.length}</p>
                    </div>
                  </div>

                  {/* Erros */}
                  {preview.validationErrors.length > 0 && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-3 max-h-32 overflow-y-auto">
                      <p className="text-xs font-semibold text-red-700 mb-2 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" /> Erros de validação
                      </p>
                      <ul className="space-y-1">
                        {preview.validationErrors.slice(0, 10).map((e, i) => (
                          <li key={i} className="text-xs text-red-600">
                            Linha {e.row}: <strong>{e.field}</strong> — {e.message}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Tabela preview */}
                  <div className="border rounded-lg overflow-hidden">
                    <div className="bg-gray-100 px-3 py-2 flex items-center gap-2">
                      <Table className="w-4 h-4 text-gray-600" />
                      <span className="text-xs font-medium text-gray-700">
                        Pré-visualização (primeiras {preview.rows.length} linhas)
                      </span>
                    </div>
                    <div className="overflow-x-auto max-h-48">
                      <table className="w-full text-xs">
                        <thead className="bg-gray-50">
                          <tr>
                            {preview.headers.slice(0, 6).map((h) => (
                              <th key={h} className="px-2 py-1.5 text-left font-medium text-gray-600 whitespace-nowrap">
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {preview.rows.slice(0, 5).map((row, i) => (
                            <tr key={i} className="border-t">
                              {preview.headers.slice(0, 6).map((h) => (
                                <td key={h} className="px-2 py-1.5 whitespace-nowrap text-gray-700">
                                  {String(row[h] ?? "").slice(0, 30)}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Modo */}
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Modo de importação</Label>
                    <Select value={mode} onValueChange={(v: any) => setMode(v)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="insert">Apenas inserir novos</SelectItem>
                        <SelectItem value="upsert">Inserir ou actualizar</SelectItem>
                        <SelectItem value="update">Apenas actualizar existentes</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={handleClose} disabled={importMutation.isPending}>
            Cancelar
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={!preview || importMutation.isPending}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            {importMutation.isPending ? (
              <><LoaderCircle className="w-4 h-4 mr-2 animate-spin" /> A importar...</>
            ) : (
              <><CheckCircle2 className="w-4 h-4 mr-2" /> Confirmar importação</>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}