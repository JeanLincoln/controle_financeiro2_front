import type { Category } from "@/entities/category.entity";
import type { SubCategory } from "@/entities/subCategory.entity";

import type { PaginationProps, PaginationResponse } from "../services.types";

export type CategoryFindAllParams = PaginationProps & {
  search?: string;
};

export type CategoryTreeNode = Pick<Category, "id" | "name"> & {
  parentId: number | null;
  description: string | null;
  color: string | null;
  icon: string | null;
  isArchived: boolean;
};

export type CategoryFindAllResponse = PaginationResponse & {
  data: CategoryTreeNode[];
  ancestors: CategoryTreeNode[];
};

export type CategoryFindByIdParams = Pick<Category, "id">;
export type CategoryFindByIdResponse = Category & {
  subCategories: SubCategory[];
};

export type UpdateCategoryParams = Omit<Category, "createdAt" | "updatedAt">;
export type CreateCategoryParams = Omit<UpdateCategoryParams, "id">;
export type CreateCategoryResponse = {
  id: number;
};
export type DeleteCategoryParams = CategoryFindByIdParams;
