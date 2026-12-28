import { toast } from "sonner";

import type { CreateOrUpdateCategory } from "@/components/Form/Category/hooks/useCategoryForm.hook";
import { useSessionRequest } from "@/store/hooks/useSession.hook";
import { useUpdateCategoryMutation } from "@/store/services/category/category.service";

type UseCategoryUpdateProps = {
  successCallback?: () => void;
  errorCallback?: () => void;
};

export function useCategoryUpdate({
  successCallback,
  errorCallback = () => toast.error("Houve um erro ao atualizar a categoria")
}: UseCategoryUpdateProps = {}) {
  const runSessionRequest = useSessionRequest();
  const [updateCategory, { isLoading }] = useUpdateCategoryMutation();

  async function handleUpdateCategory(
    categoryId: number,
    categoryData: CreateOrUpdateCategory
  ) {
    return runSessionRequest(
      () => updateCategory({ id: categoryId, ...categoryData }),
      ([error]) => {
        if (error) {
          errorCallback();
          return;
        }

        successCallback?.();
      }
    );
  }

  return { handleUpdateCategory, isLoading };
}
