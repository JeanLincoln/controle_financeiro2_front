import { createApi } from "@reduxjs/toolkit/query/react";

import type { SessionQueryArgs } from "@/store/services/services.types";

import { baseQueryWithAuth } from "../../config/base-query";
import { CACHE_TIME_INTERVALS } from "../services.constants";
import type {
  BalanceParams,
  BalanceResponse,
  CategoryRankingResponse,
  OriginRankingResponse,
  RankingParams,
  SubCategoryRankingResponse,
  TransactionRankingResponse,
  TransactionsGraphParams,
  TransactionsGraphResponse
} from "./dashboardService.types";

export const DashboardService = createApi({
  reducerPath: "dashboard-service",
  baseQuery: baseQueryWithAuth,
  refetchOnReconnect: true,
  tagTypes: ["Balance"],
  refetchOnMountOrArgChange: CACHE_TIME_INTERVALS.TWO_MINUTES,
  keepUnusedDataFor: CACHE_TIME_INTERVALS.THIRTY_SECONDS,
  endpoints: (builder) => ({
    balance: builder.query<BalanceResponse, SessionQueryArgs<BalanceParams>>({
      query: ({ sessionKey }) => ({
        sessionKey,
        method: "GET",
        url: "/dashboard/balance"
      }),
      providesTags: ["Balance"]
    }),
    transactionsGraph: builder.query<
      TransactionsGraphResponse,
      SessionQueryArgs<TransactionsGraphParams>
    >({
      query: ({ sessionKey, params: { startDate, endDate } }) => ({
        sessionKey,
        method: "GET",
        url: "/dashboard/transaction-graph",
        params: {
          startDate: startDate,
          endDate: endDate
        }
      }),
      providesTags: ["Balance"]
    }),
    categoryRanking: builder.query<
      CategoryRankingResponse,
      SessionQueryArgs<RankingParams>
    >({
      query: ({ sessionKey, params: { type } }) => ({
        sessionKey,
        method: "GET",
        url: "/dashboard/category-ranking",
        params: {
          type
        }
      }),
      providesTags: ["Balance"]
    }),
    subCategoryRanking: builder.query<
      SubCategoryRankingResponse,
      SessionQueryArgs<RankingParams>
    >({
      query: ({ sessionKey, params: { type } }) => ({
        sessionKey,
        method: "GET",
        url: "/dashboard/sub-category-ranking",
        params: {
          type
        }
      }),
      providesTags: ["Balance"]
    }),
    transactionRanking: builder.query<
      TransactionRankingResponse,
      SessionQueryArgs<RankingParams>
    >({
      query: ({ sessionKey, params: { type } }) => ({
        sessionKey,
        method: "GET",
        url: "/dashboard/transaction-ranking",
        params: {
          type
        }
      }),
      providesTags: ["Balance"]
    }),
    originRanking: builder.query<
      OriginRankingResponse,
      SessionQueryArgs<RankingParams>
    >({
      query: ({ sessionKey, params: { type } }) => ({
        sessionKey,
        method: "GET",
        url: "/dashboard/origin-ranking",
        params: {
          type
        }
      }),
      providesTags: ["Balance"]
    })
  })
});

export const {
  useBalanceQuery,
  useTransactionsGraphQuery,
  useOriginRankingQuery,
  useSubCategoryRankingQuery,
  useTransactionRankingQuery,
  useCategoryRankingQuery
} = DashboardService;
