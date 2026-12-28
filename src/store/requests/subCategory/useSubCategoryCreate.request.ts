import { toast } from "sonner";

import type { CreateOrUpdateSubCategory } from "@/components/Form/SubCategory/hooks/useSubCategoryForm.hook";
import { useSessionRequest } from "@/store/hooks/useSession.hook";
import { useCreateSubCategoryMutation } from "@/store/services/subCategory/subCategory.service";

type UseSubCategoryCreateProps = {
  successCallback: () => void;
  errorCallback?: () => void;
};

export function useSubCategoryCreate({
  successCallback,
  errorCallback = () => toast.error("Houve um erro ao criar a sub-categoria")
}: UseSubCategoryCreateProps) {
  const runSessionRequest = useSessionRequest();
  const [createSubCategory, { isLoading }] = useCreateSubCategoryMutation();

  async function handleCreateSubCategory(
    categoryId: number,
    subCategoryData: CreateOrUpdateSubCategory
  ) {
    const payload = {
      ...subCategoryData,
      categoryId
    };

    return runSessionRequest(
      () => createSubCategory(payload),
      ([error]) => {
        if (error) {
          errorCallback();
          return;
        }
        toast.success("Sub-categoria criada com sucesso");
        successCallback();
      }
    );
  }

  return { handleCreateSubCategory, isLoading };
}
