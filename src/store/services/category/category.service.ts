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
  CategoryFindAllParams,
  CategoryFindAllResponse,
  CategoryFindByIdParams,
  CategoryFindByIdResponse,
  CategoryOptionsParams,
  CategoryOptionsResponse,
  CreateCategoryParams,
  CreateCategoryResponse,
  DeleteCategoryParams,
  UpdateCategoryParams
} from "./categoryService.types";

export const CategoryService = createApi({
  reducerPath: "category-service",
  baseQuery: baseQueryWithAuth,
  refetchOnReconnect: true,
  tagTypes: ["Category"],
  refetchOnMountOrArgChange: CACHE_TIME_INTERVALS.TWO_MINUTES,
  keepUnusedDataFor: CACHE_TIME_INTERVALS.THIRTY_SECONDS,
  endpoints: (builder) => ({
    findAllCategories: builder.query<
      CategoryFindAllResponse,
      SessionQueryArgs<CategoryFindAllParams>
    >({
      query: ({ sessionKey, params }) => ({
        sessionKey,
        method: "GET",
        url: "/categories",
        params
      }),
      providesTags: ["Category"]
    }),
    infiniteFindAllCategories: builder.infiniteQuery<
      CategoryFindAllResponse,
      SessionQueryArgs<OmitPagination<CategoryFindAllParams>>,
      PaginationProps
    >({
      infiniteQueryOptions: DEFAULT_INFINITE_QUERY_OPTIONS,
      query: ({ pageParam, queryArg: { params, sessionKey } }) => ({
        sessionKey,
        method: "GET",
        url: "/categories",
        params: {
          ...pageParam,
          ...params
        }
      }),
      providesTags: ["Category"]
    }),

    findCategoryById: builder.query<
      CategoryFindByIdResponse,
      SessionQueryArgs<CategoryFindByIdParams>
    >({
      query: ({ sessionKey, params: { id } }) => ({
        sessionKey,
        method: "GET",
        url: `/categories/${id}`
      }),
      providesTags: ["Category"]
    }),
    getCategoriesOptions: builder.infiniteQuery<
      CategoryOptionsResponse,
      SessionQueryArgs<OmitPagination<CategoryOptionsParams>>,
      PaginationProps
    >({
      infiniteQueryOptions: DEFAULT_INFINITE_QUERY_OPTIONS,
      query: ({ pageParam, queryArg: { params, sessionKey } }) => ({
        sessionKey,
        method: "GET",
        url: "/categories/options",
        params: {
          ...pageParam,
          ...params
        }
      }),
      providesTags: ["Category"]
    }),
    createCategory: builder.mutation<
      CreateCategoryResponse,
      CreateCategoryParams
    >({
      query: (category) => ({
        method: "POST",
        url: "/categories",
        body: category
      }),
      invalidatesTags: invalidatesSessionTag("Category")
    }),
    updateCategory: builder.mutation<void, UpdateCategoryParams>({
      query: ({ id, ...body }) => ({
        method: "PUT",
        url: `/categories/${id}`,
        body
      }),
      invalidatesTags: invalidatesSessionTag("Category")
    }),
    deleteCategory: builder.mutation<void, DeleteCategoryParams>({
      query: ({ id }) => ({
        method: "DELETE",
        url: `/categories/${id}`
      }),
      invalidatesTags: invalidatesSessionTag("Category")
    })
  })
});

export const {
  useFindAllCategoriesQuery,
  useInfiniteFindAllCategoriesInfiniteQuery,
  useLazyFindAllCategoriesQuery,
  useLazyFindCategoryByIdQuery,
  useGetCategoriesOptionsInfiniteQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation
} = CategoryService;
