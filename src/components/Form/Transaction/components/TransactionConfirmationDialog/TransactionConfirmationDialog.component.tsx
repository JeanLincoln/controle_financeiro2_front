import type { ReactNode } from "react";
import { LoaderCircle, type LucideIcon } from "lucide-react";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from "@/components/AlertDialog/AlertDialog.component";
import { Button } from "@/components/Button/Button.component";
import { cn } from "@/utils/cn.utils";

import {
  useTransactionConfirmationDialog,
  type UseTransactionConfirmationDialogOptions
} from "./hooks/useTransactionConfirmationDialog.hook";

interface TransactionConfirmationDialogProps
  extends Omit<UseTransactionConfirmationDialogOptions, "canConfirm"> {
  title: string;
  description: string;
  symbol: LucideIcon;
  children?: ReactNode;
  destructive?: boolean;
  cancelLabel?: string;
  confirmLabel: string;
  busyLabel?: string;
  canConfirm?: boolean;
  onCloseAutoFocus: (event: Event) => void;
}

export function TransactionConfirmationDialog({
  title,
  description,
  symbol: Symbol,
  children,
  destructive = false,
  cancelLabel = "Cancelar",
  confirmLabel,
  busyLabel = "Salvando…",
  canConfirm = true,
  errorMessage,
  isLoading,
  onCancel,
  onConfirm,
  onCloseAutoFocus
}: TransactionConfirmationDialogProps) {
  const { error, handleConfirm, handleOpenChange, handleEscapeKeyDown } =
    useTransactionConfirmationDialog({
      canConfirm,
      isLoading,
      errorMessage,
      onConfirm,
      onCancel
    });

  return (
    <AlertDialog open onOpenChange={handleOpenChange}>
      <AlertDialogContent
        onCloseAutoFocus={onCloseAutoFocus}
        onEscapeKeyDown={handleEscapeKeyDown}
        className="bg-card flex max-h-[calc(100dvh-1.5rem)] flex-col gap-0 overflow-hidden rounded-xl p-0 motion-reduce:animate-none"
      >
        <div className="min-h-0 space-y-4 overflow-x-hidden overflow-y-auto p-4 sm:p-5">
          <AlertDialogHeader className="flex-row items-start gap-3 text-left">
            <span
              className={cn(
                "grid size-10 shrink-0 place-items-center rounded-md",
                destructive
                  ? "bg-destructive/10 text-destructive"
                  : "bg-muted text-foreground"
              )}
            >
              <Symbol aria-hidden="true" className="size-5" />
            </span>
            <div className="min-w-0 space-y-1">
              <AlertDialogTitle className="leading-snug">
                {title}
              </AlertDialogTitle>
              <AlertDialogDescription>{description}</AlertDialogDescription>
            </div>
          </AlertDialogHeader>
          {children}
        </div>
        <div className="bg-card shrink-0 space-y-3 border-t p-4 sm:p-5">
          {error && (
            <p role="alert" className="text-destructive text-sm">
              {error}
            </p>
          )}
          <AlertDialogFooter className="flex-col sm:flex-row">
            <AlertDialogCancel className="h-11" disabled={isLoading}>
              {cancelLabel}
            </AlertDialogCancel>
            <Button
              type="button"
              variant={destructive ? "destructive" : "default"}
              className="h-11 aria-disabled:cursor-not-allowed aria-disabled:opacity-60"
              disabled={!canConfirm && !isLoading}
              aria-disabled={isLoading}
              aria-live="polite"
              onClick={handleConfirm}
            >
              {isLoading && (
                <LoaderCircle
                  aria-hidden="true"
                  className="motion-safe:animate-spin"
                />
              )}
              {isLoading ? busyLabel : confirmLabel}
            </Button>
          </AlertDialogFooter>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
