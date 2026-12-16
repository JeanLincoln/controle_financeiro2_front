import { toast } from "sonner";

import { useDeleteCategoryMutation } from "@/store/services/category/category.service";

export function useDeleteCategory() {
  const [deleteCategory, { isLoading }] = useDeleteCategoryMutation();

  async function handleDeleteCategory(categoryId?: number) {
    if (!categoryId) return;

    try {
      await deleteCategory({ id: categoryId }).unwrap();
      toast.success("Categoria excluída com sucesso");
      return true;
    } catch (err) {
      console.error("Error deleting category:", err);
      return "Não foi possível excluir a categoria. Tente novamente.";
    }
  }

  return {
    handleDeleteCategory,
    isLoading
  };
}
