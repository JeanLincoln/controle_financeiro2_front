import { AuthService } from "../services/auth/auth.service";
import { CategoryService } from "../services/category/category.service";
import { DashboardService } from "../services/dashboard/dashboard.service";
import { OriginService } from "../services/origin/origin.service";
import { PaymentMethodService } from "../services/paymentMethod/paymentMethod.service";
import { SubCategoryService } from "../services/subCategory/subCategory.service";
import { TransactionService } from "../services/transaction/transaction.service";
import { UserService } from "../services/user/user.service";

export const apiServices = [
  AuthService,
  DashboardService,
  OriginService,
  PaymentMethodService,
  CategoryService,
  SubCategoryService,
  TransactionService,
  UserService
] as const;
