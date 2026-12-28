import { toast } from "sonner";

import { useAppSelector } from "@/store";
import { useSessionRequest } from "@/store/hooks/useSession.hook";
import { useLazyFindAllCategoriesQuery } from "@/store/services/category/category.service";
import type { CategoryFindAllParams } from "@/store/services/category/categoryService.types";
import { selectSessionKey } from "@/store/slices/auth/auth.slice";

export function useLazyFindAllCategories() {
  const sessionKey = useAppSelector(selectSessionKey);
  const runSessionRequest = useSessionRequest();
  const [fetchCategoriesTrigger, { data, isLoading }] =
    useLazyFindAllCategoriesQuery();

  async function handleFetchCategories(params: CategoryFindAllParams) {
    if (sessionKey === null) return;
    const preferCacheValue = true;

    return runSessionRequest(
      () =>
        fetchCategoriesTrigger(
          { sessionKey, params: params },
          preferCacheValue
        ),
      ([error]) => {
        if (error) {
          toast.error(
            "Houve um erro ao buscar as categorias, tente novamente mais tarde!."
          );
          return;
        }
      }
    );
  }

  return {
    handleFetchCategories,
    data,
    isLoading
  };
}
