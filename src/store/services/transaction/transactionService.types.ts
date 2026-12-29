import type {
  InstallmentGroup,
  InstallmentScope,
  Transaction,
  TransactionType
} from "@/entities/transaction.entity";

import type {
  PaginationResponse,
  SortAndPaginationProps
} from "../services.types";

export type TransactionFindAllFilters = {
  name?: string;
};

export const TransactionSortableFields = {
  Nome: "name",
  Descrição: "description",
  Tipo: "type",
  Valor: "amount",
  "Nome de origem": "origin.name",
  "Data da transação": "transactionDate",
  "Criado em": "createdAt",
  "Atualizado em": "updatedAt"
} as const;

export type TransactionSortBy =
  (typeof TransactionSortableFields)[keyof typeof TransactionSortableFields];

export type TransactionFindAllSortAndPaginationProps =
  SortAndPaginationProps<TransactionSortBy>;

export type TransactionFindAllParams =
  TransactionFindAllSortAndPaginationProps & {
    name?: string;
    type?: TransactionType;
    amount?: number;
    transactionDate?: string;
    originId?: number;
    categoriesIds?: number[];
    subCategoriesIds?: number[];
    createdAt?: string;
    updatedAt?: string;
  };

export type DisplayedCategoriesAndSubCategoriesProps = {
  id: string;
  name: string;
  icon: string;
  color: string;
};

export type FindAllTransformedTransaction = Transaction & {
  displayedCategoriesAndSubCategories: DisplayedCategoriesAndSubCategoriesProps[];
};

export type TransactionFindAllResponse = PaginationResponse & {
  data: FindAllTransformedTransaction[];
};

export type TransactionFindByIdParams = Pick<Transaction, "id">;
export type TransactionFindByIdResponse = Transaction;

export type TransactionWriteFields = Omit<
  Transaction,
  | "installmentGroupId"
  | "installmentNumber"
  | "installmentGroup"
  | "id"
  | "transactionDate"
  | "userId"
  | "origin"
  | "paymentMethod"
  | "paymentMethodId"
  | "categories"
  | "subCategories"
  | "createdAt"
  | "updatedAt"
> & {
  transactionDate: string;
  originId: number;
  categoriesIds: number[];
  subCategoriesIds: number[];
};

export type CreateTransactionDraft = TransactionWriteFields & {
  paymentMethodId: number;
  installments?: { count: number };
};

export type CreateTransactionParams = CreateTransactionDraft & {
  idempotencyKey: string;
  confirmDuplicate?: boolean;
};

export type UpdateTransactionParams = TransactionWriteFields & {
  paymentMethodId?: number;
  id: number;
  scope?: InstallmentScope;
  changeAmount?: boolean;
  changeDate?: boolean;
};

export type DeleteTransactionParams = TransactionFindByIdParams & {
  scope?: InstallmentScope;
};

export type CreateTransactionResponse = void | {
  groupId: number;
  installmentsCount: number;
};
export type InstallmentGroupParams = {
  groupId: number;
  page?: number;
  limit?: number;
};
export type InstallmentGroupResponse = PaginationResponse & {
  group: InstallmentGroup;
  currentTotalAmount: number;
  remainingCount: number;
  data: Transaction[];
};
