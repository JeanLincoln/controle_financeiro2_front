import { createApi } from "@reduxjs/toolkit/query/react";

import type { Transaction } from "@/entities/transaction.entity";
import type { SessionQueryArgs } from "@/store/services/services.types";

import {
  baseQueryWithAuth,
  invalidatesSessionTag
} from "../../config/base-query";
import { CACHE_TIME_INTERVALS } from "../services.constants";
import type { PaginationResponse } from "../services.types";
import type {
  CreateTransactionParams,
  CreateTransactionResponse,
  DeleteTransactionParams,
  InstallmentGroupParams,
  InstallmentGroupResponse,
  TransactionFindAllParams,
  TransactionFindAllResponse,
  TransactionFindByIdParams,
  TransactionFindByIdResponse,
  UpdateTransactionParams
} from "./transactionService.types";

export const TransactionService = createApi({
  reducerPath: "transaction-service",
  baseQuery: baseQueryWithAuth,
  refetchOnReconnect: true,
  tagTypes: ["Transaction"],
  refetchOnMountOrArgChange: CACHE_TIME_INTERVALS.THIRTY_MINUTES,
  keepUnusedDataFor: CACHE_TIME_INTERVALS.FIVE_MINUTES,
  endpoints: (builder) => ({
    findAllTransactions: builder.query<
      TransactionFindAllResponse,
      SessionQueryArgs<TransactionFindAllParams>
    >({
      query: ({ sessionKey, params }) => ({
        sessionKey,
        method: "GET",
        url: "/transaction",
        params
      }),
      providesTags: ["Transaction"],
      transformResponse: (
        response: PaginationResponse & {
          data: Transaction[];
        }
      ) => {
        const transactions = [...response.data];
        const transformedTransactions = transactions.map((transaction) => {
          const formattedCategories = transaction.categories.map(
            (category) => ({
              id: category.id,
              name: category.name,
              icon: category.icon,
              color: category.color
            })
          );

          const formattedSubCategories = transaction.subCategories.map(
            (subCategory) => ({
              id: subCategory.id,
              name: subCategory.name,
              icon: subCategory.icon,
              color: subCategory.color
            })
          );

          const displayedCategoriesAndSubCategories = [
            ...formattedCategories,
            ...formattedSubCategories
          ].map((item, index) => ({
            id: `${transaction.id}-${item.id}-${index}`,
            name: item.name,
            icon: item.icon,
            color: item.color
          }));

          return {
            ...transaction,
            displayedCategoriesAndSubCategories
          };
        });

        return { ...response, data: transformedTransactions };
      }
    }),
    findTransactionById: builder.query<
      TransactionFindByIdResponse,
      SessionQueryArgs<TransactionFindByIdParams>
    >({
      query: ({ sessionKey, params: { id } }) => ({
        sessionKey,
        method: "GET",
        url: `/transaction/${id}`
      }),
      providesTags: ["Transaction"]
    }),
    findInstallmentGroup: builder.query<
      InstallmentGroupResponse,
      SessionQueryArgs<InstallmentGroupParams>
    >({
      query: ({ sessionKey, params: { groupId, ...params } }) => ({
        sessionKey,
        method: "GET",
        url: `/transaction/installments/${groupId}`,
        params
      }),
      providesTags: ["Transaction"]
    }),
    createTransaction: builder.mutation<
      CreateTransactionResponse,
      CreateTransactionParams
    >({
      query: (transaction) => ({
        method: "POST",
        url: "/transaction",
        body: transaction
      }),
      invalidatesTags: invalidatesSessionTag("Transaction")
    }),
    updateTransaction: builder.mutation<void, UpdateTransactionParams>({
      query: ({ id, scope, changeAmount, changeDate, ...body }) => ({
        method: "PUT",
        url: `/transaction/${id}`,
        params: { scope, changeAmount, changeDate },
        body
      }),
      invalidatesTags: invalidatesSessionTag("Transaction")
    }),
    deleteTransaction: builder.mutation<void, DeleteTransactionParams>({
      query: ({ id, scope }) => ({
        method: "DELETE",
        url: `/transaction/${id}`,
        params: { scope }
      }),
      invalidatesTags: invalidatesSessionTag("Transaction")
    })
  })
});

export const {
  useFindInstallmentGroupQuery,
  useFindAllTransactionsQuery,
  useFindTransactionByIdQuery,
  useCreateTransactionMutation,
  useUpdateTransactionMutation,
  useDeleteTransactionMutation
} = TransactionService;
