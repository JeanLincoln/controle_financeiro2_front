import { createApi } from "@reduxjs/toolkit/query/react";

import {
  baseQueryWithAuth,
  invalidatesSessionTag
} from "@/store/config/base-query";
import type { SessionQueryArgs } from "@/store/services/services.types";

import {
  CACHE_TIME_INTERVALS,
  DEFAULT_INFINITE_QUERY_OPTIONS
} from "../services.constants";
import type { OmitPagination, PaginationProps } from "../services.types";
import type {
  CreateSubCategoryParams,
  DeleteSubCategoryParams,
  FindByIdSubCategoryParams,
  FindByIdSubCategoryResponse,
  SubCategoryFindAllParams,
  SubCategoryFindAllResponse,
  SubCategoryOptionsParams,
  SubCategoryOptionsResponse,
  UpdateSubCategoryParams
} from "./subCategoryService.types";

export const SubCategoryService = createApi({
  reducerPath: "sub-category-service",
  baseQuery: baseQueryWithAuth,
  refetchOnReconnect: true,
  tagTypes: ["SubCategory"],
  refetchOnMountOrArgChange: CACHE_TIME_INTERVALS.TWO_MINUTES,
  keepUnusedDataFor: CACHE_TIME_INTERVALS.THIRTY_SECONDS,
  endpoints: (builder) => ({
    findAllSubCategories: builder.query<
      SubCategoryFindAllResponse,
      SessionQueryArgs<SubCategoryFindAllParams>
    >({
      query: ({ sessionKey, params }) => ({
        sessionKey,
        method: "GET",
        url: `/sub-categories`,
        params
      }),
      providesTags: ["SubCategory"]
    }),
    infiniteFindAllSubCategories: builder.infiniteQuery<
      SubCategoryFindAllResponse,
      SessionQueryArgs<OmitPagination<SubCategoryFindAllParams>>,
      PaginationProps
    >({
      infiniteQueryOptions: DEFAULT_INFINITE_QUERY_OPTIONS,
      query: ({ pageParam, queryArg: { params, sessionKey } }) => ({
        sessionKey,
        method: "GET",
        url: "/sub-categories",
        params: {
          ...pageParam,
          ...params
        }
      }),
      providesTags: ["SubCategory"]
    }),
    findByIdSubCategory: builder.query<
      FindByIdSubCategoryResponse,
      SessionQueryArgs<FindByIdSubCategoryParams>
    >({
      query: ({ sessionKey, params: { categoryId, subCategoryId } }) => ({
        sessionKey,
        method: "GET",
        url: `/sub-categories/${categoryId}/${subCategoryId}`
      }),
      providesTags: ["SubCategory"]
    }),
    getSubCategoriesOptions: builder.infiniteQuery<
      SubCategoryOptionsResponse,
      SessionQueryArgs<OmitPagination<SubCategoryOptionsParams>>,
      PaginationProps
    >({
      infiniteQueryOptions: DEFAULT_INFINITE_QUERY_OPTIONS,
      query: ({ pageParam, queryArg: { params, sessionKey } }) => ({
        sessionKey,
        method: "GET",
        url: "/sub-categories/options",
        params: {
          ...pageParam,
          ...params
        }
      }),
      providesTags: ["SubCategory"]
    }),
    createSubCategory: builder.mutation<void, CreateSubCategoryParams>({
      query: ({ categoryId, ...rest }) => ({
        method: "POST",
        url: `/sub-categories/${categoryId}`,
        body: rest
      }),
      invalidatesTags: invalidatesSessionTag("SubCategory")
    }),
    updateSubCategory: builder.mutation<void, UpdateSubCategoryParams>({
      query: ({ categoryId, id, ...rest }) => ({
        method: "PUT",
        url: `/sub-categories/${categoryId}/${id}`,
        body: rest
      }),
      invalidatesTags: invalidatesSessionTag("SubCategory")
    }),
    deleteSubCategory: builder.mutation<void, DeleteSubCategoryParams>({
      query: ({ categoryId, subCategoryId }) => ({
        method: "DELETE",
        url: `/sub-categories/${categoryId}/${subCategoryId}`
      }),
      invalidatesTags: invalidatesSessionTag("SubCategory")
    })
  })
});

export const {
  useFindAllSubCategoriesQuery,
  useInfiniteFindAllSubCategoriesInfiniteQuery,
  useFindByIdSubCategoryQuery,
  useGetSubCategoriesOptionsInfiniteQuery,
  useCreateSubCategoryMutation,
  useDeleteSubCategoryMutation,
  useUpdateSubCategoryMutation
} = SubCategoryService;
