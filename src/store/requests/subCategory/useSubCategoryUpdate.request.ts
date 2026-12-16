import { toast } from "sonner";

import type { CreateOrUpdateSubCategory } from "@/components/Form/SubCategory/hooks/useSubCategoryForm.hook";
import { useAppDispatch } from "@/store";
import { useUpdateSubCategoryMutation } from "@/store/services/subCategory/subCategory.service";
import { handleRequest } from "@/utils/handleRequest.utils";

type UseSubCategoryUpdateProps = {
  successCallback: () => void;
  errorCallback?: () => void;
};

export function useSubCategoryUpdate({
  successCallback,
  errorCallback = () =>
    toast.error("Houve um erro ao atualizar a sub-categoria")
}: UseSubCategoryUpdateProps) {
  const dispatch = useAppDispatch();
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

    const [error] = await handleRequest(updateSubCategory(payload).unwrap());

    if (error) {
      errorCallback();
      return;
    }

    dispatch({
      type: "sub-category-service/invalidateTags",
      payload: ["SubCategory"]
    });
    toast.success("Sub-categoria atualizada com sucesso");
    successCallback();
  }

  return { handleUpdateSubCategory, isLoading };
}
