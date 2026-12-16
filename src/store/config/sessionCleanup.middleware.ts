import { createListenerMiddleware } from "@reduxjs/toolkit";

import { AuthService } from "@/store/services/auth/auth.service";
import { CategoryService } from "@/store/services/category/category.service";
import { DashboardService } from "@/store/services/dashboard/dashboard.service";
import { OriginService } from "@/store/services/origin/origin.service";
import { SubCategoryService } from "@/store/services/subCategory/subCategory.service";
import { TransactionService } from "@/store/services/transaction/transaction.service";
import { UserService } from "@/store/services/user/user.service";
import { AuthActions } from "@/store/slices/auth/auth.slice";

import type { RootState } from "./reducers";

const API_SERVICES = [
  AuthService,
  CategoryService,
  DashboardService,
  OriginService,
  SubCategoryService,
  TransactionService,
  UserService
] as const;

const sessionCleanup = createListenerMiddleware<RootState>();

sessionCleanup.startListening({
  actionCreator: AuthActions.logout,
  effect: (_, { dispatch }) => {
    for (const service of API_SERVICES) {
      const runningQueries = dispatch(service.util.getRunningQueriesThunk());
      runningQueries.forEach((query) => query.abort());
      dispatch(service.util.resetApiState());
    }

    window.localStorage.clear();
    window.sessionStorage.clear();
  }
});

export const sessionCleanupMiddleware = sessionCleanup.middleware;
