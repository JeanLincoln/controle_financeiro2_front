import { createApi } from "@reduxjs/toolkit/query/react";

import type { PaymentMethod } from "@/entities/paymentMethod.entity";

import {
  baseQueryWithAuth,
  invalidatesSessionTag
} from "../../config/base-query";
import {
  CACHE_TIME_INTERVALS,
  DEFAULT_INFINITE_QUERY_OPTIONS,
  FIRST_PAGE
} from "../services.constants";
import type { PaginationProps, SessionQueryArgs } from "../services.types";
import type {
  PaymentMethodFilters,
  PaymentMethodListResponse,
  PaymentMethodWriteFields,
  UpdatePaymentMethodParams
} from "./paymentMethodService.types";

const PAYMENT_METHODS_PAGE_SIZE = 12;

export const PaymentMethodService = createApi({
  reducerPath: "payment-method-service",
  baseQuery: baseQueryWithAuth,
  refetchOnReconnect: true,
  tagTypes: ["PaymentMethod"],
  refetchOnMountOrArgChange: CACHE_TIME_INTERVALS.TWO_MINUTES,
  keepUnusedDataFor: CACHE_TIME_INTERVALS.THIRTY_SECONDS,
  endpoints: (builder) => ({
    findAllPaymentMethods: builder.infiniteQuery<
      PaymentMethodListResponse,
      SessionQueryArgs<PaymentMethodFilters>,
      PaginationProps
    >({
      infiniteQueryOptions: {
        ...DEFAULT_INFINITE_QUERY_OPTIONS,
        initialPageParam: { page: FIRST_PAGE, limit: PAYMENT_METHODS_PAGE_SIZE }
      },
      query: ({ pageParam, queryArg: { params, sessionKey } }) => ({
        sessionKey,
        method: "GET",
        url: "/payment-methods",
        params: { ...pageParam, ...params }
      }),
      providesTags: ["PaymentMethod"]
    }),
    createPaymentMethod: builder.mutation<
      PaymentMethod,
      PaymentMethodWriteFields
    >({
      query: (fields) => ({
        method: "POST",
        url: "/payment-methods",
        body: fields
      }),
      invalidatesTags: invalidatesSessionTag("PaymentMethod")
    }),
    updatePaymentMethod: builder.mutation<void, UpdatePaymentMethodParams>({
      query: ({ id, ...fields }) => ({
        method: "PUT",
        url: `/payment-methods/${id}`,
        body: fields
      }),
      invalidatesTags: invalidatesSessionTag("PaymentMethod")
    }),
    archivePaymentMethod: builder.mutation<void, number>({
      query: (id) => ({
        method: "DELETE",
        url: `/payment-methods/${id}`
      }),
      invalidatesTags: invalidatesSessionTag("PaymentMethod")
    })
  })
});

export const {
  useFindAllPaymentMethodsInfiniteQuery,
  useCreatePaymentMethodMutation,
  useUpdatePaymentMethodMutation,
  useArchivePaymentMethodMutation
} = PaymentMethodService;
