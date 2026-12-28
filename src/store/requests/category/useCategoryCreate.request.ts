import { toast } from "sonner";

import type { CreateOrUpdateCategory } from "@/components/Form/Category/hooks/useCategoryForm.hook";
import { useSessionRequest } from "@/store/hooks/useSession.hook";
import { useCreateCategoryMutation } from "@/store/services/category/category.service";

type UseCategoryCreateProps = {
  successCallback?: (categoryId: number) => void;
  errorCallback?: () => void;
};

export function useCategoryCreate({
  successCallback,
  errorCallback = () => toast.error("Houve um erro ao criar a categoria")
}: UseCategoryCreateProps = {}) {
  const runSessionRequest = useSessionRequest();
  const [createCategory, { isLoading }] = useCreateCategoryMutation();

  async function handleCreateCategory(categoryData: CreateOrUpdateCategory) {
    return runSessionRequest(
      () => createCategory(categoryData),
      ([error, result]) => {
        if (error) {
          errorCallback();
          return;
        }
        try {
          successCallback?.(result.id);
        } catch {
          errorCallback();
        }
      }
    );
  }

  return { handleCreateCategory, isLoading };
}
