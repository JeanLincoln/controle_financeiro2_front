import { toast } from "sonner";

import type { CreateOrUpdateOrigin } from "@/components/Form/Origin/hooks/useOriginForm.hook";
import { useSessionRequest } from "@/store/hooks/useSession.hook";
import { useCreateOriginMutation } from "@/store/services/origin/origin.service";
import type { OriginFindByIdResponse } from "@/store/services/origin/originService.types";

type UseOriginCreateProps = {
  successCallback?: (origin: OriginFindByIdResponse) => void;
  errorCallback?: () => void;
};

export function useOriginCreate({
  successCallback,
  errorCallback = () => toast.error("Houve um erro ao criar a origem")
}: UseOriginCreateProps = {}) {
  const runSessionRequest = useSessionRequest();
  const [createOrigin, { isLoading }] = useCreateOriginMutation();

  async function handleCreateOrigin(originData: CreateOrUpdateOrigin) {
    return runSessionRequest(
      () => createOrigin(originData),
      ([error, createdOrigin]) => {
        if (error) {
          errorCallback();
          return;
        }

        toast.success("Origem criada com sucesso");
        successCallback?.(createdOrigin);
      }
    );
  }

  return { handleCreateOrigin, isLoading };
}
