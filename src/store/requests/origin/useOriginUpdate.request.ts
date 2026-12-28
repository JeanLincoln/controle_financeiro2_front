import { toast } from "sonner";

import type { CreateOrUpdateOrigin } from "@/components/Form/Origin/hooks/useOriginForm.hook";
import { useSessionRequest } from "@/store/hooks/useSession.hook";
import { useUpdateOriginMutation } from "@/store/services/origin/origin.service";

type UseOriginUpdateProps = {
  successCallback?: () => void;
  errorCallback?: () => void;
};

export function useOriginUpdate({
  successCallback,
  errorCallback = () => toast.error("Houve um erro ao atualizar a origem")
}: UseOriginUpdateProps = {}) {
  const runSessionRequest = useSessionRequest();
  const [updateOrigin, { isLoading }] = useUpdateOriginMutation();

  async function handleUpdateOrigin(
    originId: number,
    originData: CreateOrUpdateOrigin
  ) {
    return runSessionRequest(
      () => updateOrigin({ id: originId, ...originData }),
      ([error]) => {
        if (error) {
          errorCallback();
          return;
        }
        toast.success("Origem atualizada com sucesso");
        successCallback?.();
      }
    );
  }

  return { handleUpdateOrigin, isLoading };
}
