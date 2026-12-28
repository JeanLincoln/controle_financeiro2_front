import { createApi } from "@reduxjs/toolkit/query/react";

import type { SessionQueryArgs } from "@/store/services/services.types";

import {
  baseQueryWithAuth,
  invalidatesSessionTag
} from "../../config/base-query";
import {
  CACHE_TIME_INTERVALS,
  DEFAULT_INFINITE_QUERY_OPTIONS
} from "../services.constants";
import type { OmitPagination, PaginationProps } from "../services.types";
import type {
  CreateOriginParams,
  DeleteOriginParams,
  OriginFindAllParams,
  OriginFindAllResponse,
  OriginFindByIdParams,
  OriginFindByIdResponse,
  OriginOptionsParams,
  OriginOptionsResponse,
  UpdateOriginParams
} from "./originService.types";

export const OriginService = createApi({
  reducerPath: "origin-service",
  baseQuery: baseQueryWithAuth,
  refetchOnReconnect: true,
  tagTypes: ["Origin"],
  refetchOnMountOrArgChange: CACHE_TIME_INTERVALS.TWO_MINUTES,
  keepUnusedDataFor: CACHE_TIME_INTERVALS.THIRTY_SECONDS,
  endpoints: (builder) => ({
    findAllOrigins: builder.query<
      OriginFindAllResponse,
      SessionQueryArgs<OriginFindAllParams>
    >({
      query: ({ sessionKey, params }) => ({
        sessionKey,
        method: "GET",
        url: "/origin",
        params
      }),
      providesTags: ["Origin"]
    }),
    infiniteFindAllOrigins: builder.infiniteQuery<
      OriginFindAllResponse,
      SessionQueryArgs<OmitPagination<OriginFindAllParams>>,
      PaginationProps
    >({
      infiniteQueryOptions: DEFAULT_INFINITE_QUERY_OPTIONS,
      query: ({ pageParam, queryArg: { params, sessionKey } }) => ({
        sessionKey,
        method: "GET",
        url: "/origin",
        params: {
          ...pageParam,
          ...params
        }
      }),
      providesTags: ["Origin"]
    }),
    findOriginById: builder.query<
      OriginFindByIdResponse,
      SessionQueryArgs<OriginFindByIdParams>
    >({
      query: ({ sessionKey, params: { id } }) => ({
        sessionKey,
        method: "GET",
        url: `/origin/${id}`
      }),
      providesTags: ["Origin"]
    }),
    getOriginsOptions: builder.infiniteQuery<
      OriginOptionsResponse,
      SessionQueryArgs<OmitPagination<OriginOptionsParams>>,
      PaginationProps
    >({
      infiniteQueryOptions: DEFAULT_INFINITE_QUERY_OPTIONS,
      query: ({ pageParam, queryArg: { params, sessionKey } }) => ({
        sessionKey,
        method: "GET",
        url: "/origin/options",
        params: {
          ...pageParam,
          ...params
        }
      }),
      providesTags: ["Origin"]
    }),
    createOrigin: builder.mutation<OriginFindByIdResponse, CreateOriginParams>({
      query: (origin) => ({
        method: "POST",
        url: "/origin",
        body: origin
      }),
      invalidatesTags: invalidatesSessionTag("Origin")
    }),
    updateOrigin: builder.mutation<void, UpdateOriginParams>({
      query: ({ id, ...body }) => ({
        method: "PUT",
        url: `/origin/${id}`,
        body
      }),
      invalidatesTags: invalidatesSessionTag("Origin")
    }),
    deleteOrigin: builder.mutation<void, DeleteOriginParams>({
      query: ({ id }) => ({
        method: "DELETE",
        url: `/origin/${id}`
      }),
      invalidatesTags: invalidatesSessionTag("Origin")
    })
  })
});

export const {
  useFindAllOriginsQuery,
  useInfiniteFindAllOriginsInfiniteQuery,
  useLazyFindAllOriginsQuery,
  useLazyFindOriginByIdQuery,
  useCreateOriginMutation,
  useUpdateOriginMutation,
  useDeleteOriginMutation,
  useGetOriginsOptionsInfiniteQuery
} = OriginService;
