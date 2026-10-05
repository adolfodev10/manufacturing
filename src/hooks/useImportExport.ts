import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  importExportRoutes,
} from "@/modules/services/api/importExport";
import {
  buildExportFilename,
  downloadBlob,
} from "@/lib/importExportUtils";
import type {
  ExportOptions,
  ImportOptions,
} from "@/interfaces/routes/importExport";
import { ENTITY_SCHEMAS } from "@/interfaces/routes/importExport";

export function useExport() {
  return useMutation({
    mutationFn: async (options: ExportOptions) => {
      const blob = await importExportRoutes.export(options);
      const filename = buildExportFilename(options.entity, options.format);
      downloadBlob(blob, filename);
      return filename;
    },
    onSuccess: (filename) => {
      toast.success(`Ficheiro exportado: ${filename}`);
    },
    onError: (error: any) => {
      if (error?.message === "PDF_USE_FRONTEND") return;
      toast.error(error?.message || "Erro ao exportar");
    },
  });
}

export function useImportPreview() {
  return useMutation({
    mutationFn: ({ entity, file }: { entity: string; file: File }) =>
      importExportRoutes.preview(entity, file),
    onError: (error: any) => {
      toast.error(error?.message || "Erro ao ler ficheiro");
    },
  });
}

export function useImport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (options: ImportOptions) => importExportRoutes.import(options),
    onSuccess: (result, variables) => {
      if (variables.dryRun) return;

      if (result.errors.length > 0 && !variables.skipErrors) {
        toast.warning(
          `Importação concluída com ${result.errors.length} erro(s). ${result.inserted} inserido(s).`,
        );
      } else {
        toast.success(
          `Importação concluída: ${result.inserted} inserido(s), ${result.updated} actualizado(s)`,
        );
      }

      // Invalidar caches relevantes
      const entity = variables.entity;
      if (entity === "products") {
        queryClient.invalidateQueries({ queryKey: ["getAllProducts"] });
      }
      if (entity === "estoque") {
        queryClient.invalidateQueries({ queryKey: ["estoque"] });
      }
      if (entity === "clients") {
        queryClient.invalidateQueries({ queryKey: ["clients"] });
      }
    },
    onError: (error: any) => {
      toast.error(error?.message || "Erro ao importar");
    },
  });
}

export function canUserImportExport(userRole?: string, entity?: string): boolean {
  if (!userRole || !entity) return false;
  const schema = ENTITY_SCHEMAS[entity as keyof typeof ENTITY_SCHEMAS];
  if (!schema) return false;
  return schema.requiredRoles.includes(userRole.toUpperCase());
}