import { toast } from "sonner";

import { useSessionRequest } from "@/store/hooks/useSession.hook";
import { useDeleteOriginMutation } from "@/store/services/origin/origin.service";
import type { ReduxErrorProps } from "@/store/store.types";

export function useDeleteOrigin() {
  const runSessionRequest = useSessionRequest();
  const [deleteOrigin, { isLoading }] = useDeleteOriginMutation();

  async function handleDeleteOrigin(originId?: number) {
    if (!originId) return;

    return runSessionRequest(
      () => deleteOrigin({ id: originId }),
      ([error]) => {
        if (error) {
          console.error("Error deleting origin:", error);
          const isOriginUsedByTransactions =
            (error as ReduxErrorProps).data?.message ===
            "This origin cannot be deleted because it is used by transactions";

          return isOriginUsedByTransactions
            ? "Esta origem está vinculada a transações e não pode ser excluída."
            : "Não foi possível excluir a origem. Tente novamente.";
        }

        toast.success("Origem excluída com sucesso");
        return true;
      }
    );
  }

  return {
    handleDeleteOrigin,
    isLoading
  };
}
