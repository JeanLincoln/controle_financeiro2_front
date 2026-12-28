import { toast } from "sonner";

import { useAppSelector } from "@/store";
import { useSessionRequest } from "@/store/hooks/useSession.hook";
import { useLazyFindCategoryByIdQuery } from "@/store/services/category/category.service";
import { selectSessionKey } from "@/store/slices/auth/auth.slice";

type UseFindCategoryByIdProps = {
  id: string | null;
};

export function useFindCategoryById({ id }: UseFindCategoryByIdProps) {
  const sessionKey = useAppSelector(selectSessionKey);
  const runSessionRequest = useSessionRequest();
  const [fetchCategory, { data: category, isLoading, isFetching }] =
    useLazyFindCategoryByIdQuery();

  async function getCategory() {
    if (!id) return;

    if (sessionKey === null) return;
    const preferCacheValue = true;

    return runSessionRequest(
      () =>
        fetchCategory(
          { sessionKey, params: { id: Number(id) } },
          preferCacheValue
        ),
      ([error]) => {
        if (error) {
          toast.error("Erro ao buscar categoria");
          return;
        }
      }
    );
  }

  return {
    idParam: id,
    getCategory,
    category,
    isLoading: isLoading || isFetching
  };
}
