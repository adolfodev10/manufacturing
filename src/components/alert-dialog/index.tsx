import { useEffect, useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../ui/alert-dialog";

interface IAlertProps {
  children?: React.ReactNode | undefined;
  cancel?: string;
  confirm?: string;
  title?: string;
  onConfirm?: () => void;
  onClose?: () => void;
  isOpen: boolean;
  isLoading?: boolean;
  message?: string;
}

export const AlertDialogErrorMessage = ({
  message,
  isOpen,
  onClose,
}: IAlertProps) => {
  const [open, setOpen] = useState(isOpen);

  useEffect(() => {
    setOpen(isOpen);
  }, [isOpen]);

  const handleClose = () => {
    setOpen(false);
    onClose?.(); // Notifica o componente pai que o modal foi fechado.
  };

  return (
    <AlertDialog open={open}>
      <AlertDialogContent className="w-[80%]">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-red-500">Erro</AlertDialogTitle>
          <AlertDialogDescription>{message}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogAction
            onClick={handleClose}
            className="bg-red-500 text-white hover:bg-red-600"
          >
            Fechar
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
