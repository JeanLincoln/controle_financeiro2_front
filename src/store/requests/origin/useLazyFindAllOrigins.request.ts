import { toast } from "sonner";

import { useAppSelector } from "@/store";
import { useSessionRequest } from "@/store/hooks/useSession.hook";
import { useLazyFindAllOriginsQuery } from "@/store/services/origin/origin.service";
import type { OriginFindAllParams } from "@/store/services/origin/originService.types";
import { selectSessionKey } from "@/store/slices/auth/auth.slice";

export function useLazyFindAllOrigins() {
  const sessionKey = useAppSelector(selectSessionKey);
  const runSessionRequest = useSessionRequest();
  const [fetchOriginsTrigger, { data, isLoading }] =
    useLazyFindAllOriginsQuery();

  async function handleFetchOrigins(params: OriginFindAllParams) {
    if (sessionKey === null) return;
    const preferCacheValue = true;

    return runSessionRequest(
      () =>
        fetchOriginsTrigger({ sessionKey, params: params }, preferCacheValue),
      ([error]) => {
        if (error) {
          toast.error(
            "Houve um erro ao buscar as origens, tente novamente mais tarde!."
          );
          return;
        }
      }
    );
  }

  return {
    handleFetchOrigins,
    data,
    isLoading
  };
}
