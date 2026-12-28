import type { ReactNode } from "react";
import { Provider } from "react-redux";
import { cleanup, render } from "@testing-library/react";
import { vi } from "vitest";

import type { Origin } from "@/entities/origin.entity";
import { TransactionType } from "@/entities/transaction.entity";
import { makeStore } from "@/store";
import type { AuthSessionResponse } from "@/store/services/auth/authService.types";
import type { PaginationResponse } from "@/store/services/services.types";
import { AuthActions } from "@/store/slices/auth/auth.slice";

const timestamp = new Date("2025-01-31T00:00:00Z");

export const account = {
  id: 1,
  firstName: "Ana",
  lastName: "Teste",
  email: "ana@example.test",
  createdAt: timestamp.toISOString(),
  updatedAt: timestamp.toISOString(),
  permissions: ["platform.profile.read_own", "platform.profile.update_own"]
} satisfies AuthSessionResponse;

export const origin: Origin = {
  id: 9,
  name: "Carteira",
  description: "",
  color: "#227744",
  icon: "Wallet",
  createdAt: timestamp,
  updatedAt: timestamp
};

export const category = {
  ...origin,
  id: 4,
  name: "Alimentação",
  icon: "Utensils"
};
export const subCategory = {
  ...category,
  id: 6,
  name: "Mercado",
  categoryId: category.id
};

export const expense = {
  id: 17,
  name: "Compra de janeiro",
  description: "",
  type: TransactionType.EXPENSE,
  amount: 20.35,
  transactionDate: timestamp.toISOString(),
  createdAt: timestamp.toISOString(),
  updatedAt: timestamp.toISOString(),
  userId: account.id,
  origin,
  categories: [category],
  subCategories: [subCategory]
};

export function pageResponse<T>(
  data: T[],
  metadata: Partial<PaginationResponse["pagination"]> = {}
) {
  return Response.json({
    data,
    pagination: {
      firstPage: 1,
      lastPage: 1,
      page: 1,
      from: data.length === 0 ? 0 : 1,
      to: data.length,
      limit: 12,
      total: data.length,
      totalPages: 1,
      hasNext: false,
      hasPrevious: false,
      ...metadata
    }
  });
}

export function renderPrivateFinance(view: ReactNode) {
  const store = makeStore();
  store.dispatch(AuthActions.login(account));
  render(<Provider store={store}>{view}</Provider>);
  return store;
}

export function cleanUpPrivateFinance() {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
}
