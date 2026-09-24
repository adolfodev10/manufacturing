import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useQuery } from "@tanstack/react-query";
import { categoriasRoutes } from "@/modules/services/api/categorias";
import { LoaderCircle } from "lucide-react";

interface CategoriaSelectProps {
  value?: string; // categoriaId
  onChange: (categoriaId: string, categoriaNome: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export const CategoriaSelect = ({
  value,
  onChange,
  placeholder = "Selecione uma categoria",
  disabled = false,
  className,
}: CategoriaSelectProps) => {
  const { data: categorias = [], isLoading } = useQuery({
    queryKey: ["categorias"],
    queryFn: () => categoriasRoutes.getAll(),
    staleTime: 1000 * 60 * 5, 
  });
  console.log("Categorias:", categorias); 

  return (
    <Select
      value={value || ""}
      onValueChange={(id) => {
          console.log("ID selecionado:", id);
        const cat = categorias.find((c) => c.id === id);
        onChange(id, cat?.nome ?? "");
      }}
      disabled={disabled || isLoading}
    >
      <SelectTrigger className={className}>
        {isLoading ? (
          <div className="flex items-center gap-2 text-gray-500">
            <LoaderCircle className="w-4 h-4 animate-spin" />
            A carregar...
          </div>
        ) : (
          <SelectValue placeholder={placeholder} />
        )}
      </SelectTrigger>
      <SelectContent>
        {categorias.length === 0 ? (
          <div className="p-3 text-center text-sm text-gray-500">
            Nenhuma categoria cadastrada
          </div>
        ) : (
          categorias.map((cat) => (
            <SelectItem key={cat.id} value={cat.id}>
              {cat.nome}
            </SelectItem>
          ))
        )}
      </SelectContent>
    </Select>
  );
};