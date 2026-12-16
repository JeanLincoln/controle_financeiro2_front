import { useEffect } from "react";
import { toast } from "sonner";

import { useAppSelector } from "@/store";

export function useQueryErrorToast(error: unknown, message: string) {
  const isAuthenticated = useAppSelector((state) => Boolean(state.auth.user));

  useEffect(() => {
    if (!isAuthenticated || !error) return;

    const toastId = toast.error(message);
    return () => {
      toast.dismiss(toastId);
    };
  }, [error, isAuthenticated, message]);
}
