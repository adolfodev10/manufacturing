// src/components/confirm-delete-modal.tsx
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertTriangle,
  Trash2,
  X,
  Calendar,
  Package,
  ShieldAlert,
} from "lucide-react";
import { useState } from "react";
import { LoaderCircle } from "lucide-react";

interface ProductToDelete {
  id_product: string;
  name_product: string;
  price: string;
  quantity: string;
  date_validate: string;
  category: string;
  isExpired: boolean;
}

interface ConfirmDeleteModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  product: ProductToDelete;
  userRole: string;
  userName: string;
}

export const ConfirmDeleteModal = ({
  open,
  onClose,
  onConfirm,
  product,
  userRole,
  userName,
}: ConfirmDeleteModalProps) => {
  const [isLoading, setIsLoading] = useState(false);

  const rolesPermitidas = ["ADMINISTRADOR", "GERENTE"];
  const temPermissao = rolesPermitidas.includes(userRole);

  const handleDelete = async () => {
    if (!temPermissao) {
      return;
    }
    setIsLoading(true);
    try {
      await onConfirm();
      setIsLoading(false);
      onClose();
    } catch (error) {
      setIsLoading(false);
    }
  };

  const isExpired = product.isExpired || new Date(product.date_validate) < new Date();

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div
            className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full mb-4 ${
              temPermissao ? "bg-red-100" : "bg-gray-100"
            }`}
          >
            {temPermissao ? (
              <Trash2 className="w-6 h-6 text-red-600" />
            ) : (
              <ShieldAlert className="w-6 h-6 text-gray-600" />
            )}
          </div>
          <DialogTitle className="text-center text-xl">
            {temPermissao ? "Confirmar Eliminação" : "Sem Permissão"}
          </DialogTitle>
          <DialogDescription className="text-center">
            {temPermissao
              ? "Tem certeza que deseja eliminar este produto? Esta ação não pode ser desfeita."
              : "Apenas ADMINISTRADOR e GERENTE podem eliminar produtos."}
          </DialogDescription>
        </DialogHeader>

        {/* Info do Produto */}
        <div className="bg-gray-50 rounded-lg p-4 space-y-3">
          <div className="flex items-center gap-2">
            <Package className="w-4 h-4 text-gray-600" />
            <span className="font-medium">{product.name_product}</span>
          </div>
          
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <span className="text-gray-500">Preço:</span>
              <span className="ml-1 font-medium">
                {parseFloat(product.price).toLocaleString('pt-PT', { style: 'currency', currency: 'EUR' })}
              </span>
            </div>
            <div>
              <span className="text-gray-500">Stock:</span>
              <span className="ml-1 font-medium">{product.quantity}</span>
            </div>
            <div>
              <span className="text-gray-500">Categoria:</span>
              <Badge variant="outline" className="ml-1">
                {product.category}
              </Badge>
            </div>
            <div>
              <span className="text-gray-500">Validade:</span>
              <span className="ml-1 font-medium">
                {new Date(product.date_validate).toLocaleDateString("pt-PT")}
              </span>
            </div>
          </div>

          {/* Badge de expirado */}
          {isExpired && (
            <div className="flex items-center gap-2 p-2 bg-red-50 rounded text-sm text-red-700">
              <Calendar className="w-4 h-4" />
              <span>
                Produto expirado desde{" "}
                {new Date(product.date_validate).toLocaleDateString("pt-PT")}
              </span>
            </div>
          )}
        </div>

        {/* Info do Operador */}
        <div className="text-sm text-gray-600 space-y-1">
          <div className="flex justify-between">
            <span>Operador:</span>
            <span className="font-medium">{userName}</span>
          </div>
          <div className="flex justify-between">
            <span>Função:</span>
            <Badge
              className={
                temPermissao
                  ? "bg-green-100 text-green-700"
                  : "bg-red-100 text-red-700"
              }
            >
              {userRole}
            </Badge>
          </div>
        </div>

        {/* Aviso */}
        {temPermissao && (
          <div className="flex items-start gap-2 p-3 bg-yellow-50 rounded-lg text-sm text-yellow-700">
            <AlertTriangle className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium">Atenção!</p>
              <p>
                O produto será movido para a lista de produtos expirados e
                poderá ser consultado posteriormente.
              </p>
            </div>
          </div>
        )}

        {/* Botões */}
        <div className="flex gap-2 justify-end">
          <Button variant="outline" onClick={onClose}>
            <X className="w-4 h-4 mr-2" />
            Cancelar
          </Button>
          {temPermissao && (
            <Button
              onClick={handleDelete}
              disabled={isLoading}
              className="bg-red-600 hover:bg-red-700"
            >
              {isLoading ? (
                <LoaderCircle className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Trash2 className="w-4 h-4 mr-2" />
              )}
              Confirmar Eliminação
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};