import type { Category } from "./category.entity";
import type { Origin } from "./origin.entity";
import type { PaymentMethod } from "./paymentMethod.entity";
import type { SubCategory } from "./subCategory.entity";

export const TransactionType = {
  INCOME: "INCOME",
  EXPENSE: "EXPENSE"
} as const;

export type TransactionType =
  (typeof TransactionType)[keyof typeof TransactionType];

export interface Transaction {
  id: number;
  name: string;
  description: string;
  type: keyof typeof TransactionType;
  amount: number;
  transactionDate: Date;
  createdAt: Date;
  updatedAt: Date;
  userId: number;
  installmentGroupId?: number | null;
  installmentNumber?: number | null;
  installmentGroup?: InstallmentGroup | null;
  origin: Origin;
  paymentMethodId: number;
  paymentMethod: PaymentMethod;
  categories: Category[];
  subCategories: SubCategory[];
}

export type TransactionRanking = {
  name: string;
  description: string;
  type: keyof typeof TransactionType;
  transaction_date: string;
  amount: string;
  ranking: string;
}[];

export interface InstallmentGroup {
  id: number;
  originalTotalAmount: number;
  installmentsCount: number;
  firstTransactionDate: string;
}

export const InstallmentScope = {
  SINGLE: "SINGLE",
  THIS_AND_FOLLOWING: "THIS_AND_FOLLOWING",
  ALL: "ALL"
} as const;
export type InstallmentScope =
  (typeof InstallmentScope)[keyof typeof InstallmentScope];
