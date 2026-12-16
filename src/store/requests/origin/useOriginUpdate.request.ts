import { toast } from "sonner";

import type { CreateOrUpdateOrigin } from "@/components/Form/Origin/hooks/useOriginForm.hook";
import { useUpdateOriginMutation } from "@/store/services/origin/origin.service";
import { handleRequest } from "@/utils/handleRequest.utils";

type UseOriginUpdateProps = {
  successCallback?: () => void;
  errorCallback?: () => void;
};

export function useOriginUpdate({
  successCallback,
  errorCallback = () => toast.error("Houve um erro ao atualizar a origem")
}: UseOriginUpdateProps = {}) {
  const [updateOrigin, { isLoading }] = useUpdateOriginMutation();

  async function handleUpdateOrigin(
    originId: number,
    originData: CreateOrUpdateOrigin
  ) {
    const [error] = await handleRequest(
      updateOrigin({ id: originId, ...originData }).unwrap()
    );

    if (error) {
      errorCallback();
      return;
    }
    toast.success("Origem atualizada com sucesso");
    successCallback?.();
  }

  return { handleUpdateOrigin, isLoading };
}
