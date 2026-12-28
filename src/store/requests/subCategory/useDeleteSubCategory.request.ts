import { toast } from "sonner";

import { useAppDispatch } from "@/store";
import { useSessionRequest } from "@/store/hooks/useSession.hook";
import { CategoryService } from "@/store/services/category/category.service";
import { useDeleteSubCategoryMutation } from "@/store/services/subCategory/subCategory.service";

export function useDeleteSubCategory() {
  const dispatch = useAppDispatch();
  const runSessionRequest = useSessionRequest();
  const [deleteSubCategory, { isLoading }] = useDeleteSubCategoryMutation();

  async function handleDeleteSubCategory(
    categoryId: number,
    subCategoryId: number
  ) {
    if (!subCategoryId) return;

    return runSessionRequest(
      () => deleteSubCategory({ categoryId, subCategoryId }),
      ([error]) => {
        if (error) {
          console.error("Error deleting sub-category:", error);
          return "Não foi possível excluir a subcategoria. Tente novamente.";
        }

        dispatch(CategoryService.util.invalidateTags(["Category"]));
        toast.success("Sub-categoria excluída com sucesso");
        return true;
      }
    );
  }

  return {
    handleDeleteSubCategory,
    isLoading
  };
}
