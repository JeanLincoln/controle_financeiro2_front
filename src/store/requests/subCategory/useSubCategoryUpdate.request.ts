import { toast } from "sonner";

import type { CreateOrUpdateSubCategory } from "@/components/Form/SubCategory/hooks/useSubCategoryForm.hook";
import { useSessionRequest } from "@/store/hooks/useSession.hook";
import { useUpdateSubCategoryMutation } from "@/store/services/subCategory/subCategory.service";

type UseSubCategoryUpdateProps = {
  successCallback: () => void;
  errorCallback?: () => void;
};

export function useSubCategoryUpdate({
  successCallback,
  errorCallback = () =>
    toast.error("Houve um erro ao atualizar a sub-categoria")
}: UseSubCategoryUpdateProps) {
  const runSessionRequest = useSessionRequest();
  const [updateSubCategory, { isLoading }] = useUpdateSubCategoryMutation();

  async function handleUpdateSubCategory(
    categoryId: number,
    subCategoryId: number,
    subCategoryData: CreateOrUpdateSubCategory
  ) {
    const payload = {
      ...subCategoryData,
      categoryId,
      id: subCategoryId
    };

    return runSessionRequest(
      () => updateSubCategory(payload),
      ([error]) => {
        if (error) {
          errorCallback();
          return;
        }

        toast.success("Sub-categoria atualizada com sucesso");
        successCallback();
      }
    );
  }

  return { handleUpdateSubCategory, isLoading };
}
