import { toast } from "sonner";

import { useSessionRequest } from "@/store/hooks/useSession.hook";
import { useDeleteCategoryMutation } from "@/store/services/category/category.service";

export function useDeleteCategory() {
  const runSessionRequest = useSessionRequest();
  const [deleteCategory, { isLoading }] = useDeleteCategoryMutation();

  async function handleDeleteCategory(categoryId?: number) {
    if (!categoryId) return;

    return runSessionRequest(
      () => deleteCategory({ id: categoryId }),
      ([error]) => {
        if (error) {
          console.error("Error deleting category:", error);
          return "Não foi possível excluir a categoria. Tente novamente.";
        }

        toast.success("Categoria excluída com sucesso");
        return true;
      }
    );
  }

  return {
    handleDeleteCategory,
    isLoading
  };
}
