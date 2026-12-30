import type { ReactNode } from "react";
import { Provider } from "react-redux";
import { cleanup, render } from "@testing-library/react";
import { vi } from "vitest";

import type { Origin } from "@/entities/origin.entity";
import type { PaymentMethod } from "@/entities/paymentMethod.entity";
import { TransactionType } from "@/entities/transaction.entity";
import { makeStore } from "@/store";
import type { AuthSessionResponse } from "@/store/services/auth/authService.types";
import type { CategoryTreeNode } from "@/store/services/category/categoryService.types";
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
export const categoryNode: CategoryTreeNode = {
  id: category.id,
  name: category.name,
  parentId: null,
  isArchived: false,
  description: null,
  color: null,
  icon: null
};
export const subCategory = {
  ...category,
  id: 6,
  name: "Mercado",
  categoryId: category.id
};

export const paymentMethod: PaymentMethod = {
  id: 12,
  name: "Pix",
  color: "#06b6d4",
  icon: "QrCode",
  isActive: true
};
export const creditCard: PaymentMethod = {
  id: 13,
  name: "Cartão de crédito",
  color: "#3b82f6",
  icon: "CreditCard",
  isActive: true
};
export const archivedMethod: PaymentMethod = {
  id: 14,
  name: "Boleto antigo",
  color: "#6b7280",
  icon: "Wallet",
  isActive: false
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
  paymentMethodId: paymentMethod.id,
  paymentMethod,
  categories: [category],
  subCategories: [subCategory]
};

function pagePayload<T>(
  data: T[],
  metadata: Partial<PaginationResponse["pagination"]> = {}
) {
  return {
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
  };
}

export function pageResponse<T>(
  data: T[],
  metadata?: Partial<PaginationResponse["pagination"]>
) {
  return Response.json(pagePayload(data, metadata));
}

export function categoryListResponse(
  data = [categoryNode],
  ancestors: CategoryTreeNode[] = [],
  metadata?: Partial<PaginationResponse["pagination"]>
) {
  return Response.json({ ...pagePayload(data, metadata), ancestors });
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
