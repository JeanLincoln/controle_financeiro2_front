import { useRef, useState } from "react";

export interface UseTransactionConfirmationDialogOptions {
  canConfirm: boolean;
  isLoading: boolean;
  errorMessage: string;
  onConfirm: () => Promise<boolean | string | undefined>;
  onCancel: () => void;
}

export function useTransactionConfirmationDialog({
  canConfirm,
  isLoading,
  errorMessage,
  onConfirm,
  onCancel
}: UseTransactionConfirmationDialogOptions) {
  const inFlight = useRef(false);
  const [error, setError] = useState<string>();

  function isConfirming() {
    return inFlight.current || isLoading;
  }

  async function handleConfirm() {
    if (!canConfirm || isConfirming()) return;

    inFlight.current = true;
    setError(undefined);
    try {
      const result = await onConfirm();
      if (typeof result === "string") {
        setError(result);
        return;
      }
      if (result === false) setError(errorMessage);
    } finally {
      inFlight.current = false;
    }
  }

  function handleOpenChange(open: boolean) {
    if (!open && !isConfirming()) onCancel();
  }

  function handleEscapeKeyDown(event: KeyboardEvent) {
    if (isConfirming()) event.preventDefault();
  }

  return { error, handleConfirm, handleOpenChange, handleEscapeKeyDown };
}
