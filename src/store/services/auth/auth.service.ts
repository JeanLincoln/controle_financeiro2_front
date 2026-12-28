import { createApi } from "@reduxjs/toolkit/query/react";

import { baseQuery, isSessionError } from "../../config/fetch-base-query";
import { AuthActions } from "../../slices/auth/auth.slice";
import type {
  AuthSessionParams,
  AuthSessionResponse,
  RegisterUserParams
} from "./authService.types";

export const LOGOUT_CACHE_KEY = "logout";

export const AuthService = createApi({
  reducerPath: "auth-service",
  baseQuery: baseQuery,
  tagTypes: ["Session"],
  endpoints: (builder) => ({
    currentSession: builder.query<AuthSessionResponse, number>({
      query: () => ({
        url: "/auth/me",
        cache: "no-store"
      }),
      providesTags: ["Session"],
      async onQueryStarted(
        version,
        { dispatch, queryFulfilled }
      ): Promise<void> {
        try {
          const { data: user } = await queryFulfilled;
          dispatch(AuthActions.confirmSession({ version, user }));
        } catch (failure) {
          if (
            !failure ||
            typeof failure !== "object" ||
            !("error" in failure) ||
            !isSessionError(failure.error)
          )
            return;

          const pendingLogout = dispatch(
            AuthService.util.getRunningMutationThunk("logout", LOGOUT_CACHE_KEY)
          );
          if (pendingLogout) await pendingLogout;

          dispatch(AuthActions.confirmSession({ version, user: null }));
        }
      }
    }),
    login: builder.mutation<AuthSessionResponse, AuthSessionParams>({
      query: ({ email, password }) => ({
        method: "POST",
        url: `/auth/login`,
        body: {
          email,
          password
        }
      })
    }),
    logout: builder.mutation<void, void>({
      query: () => ({
        method: "POST",
        url: `/auth/logout`
      })
    }),
    register: builder.mutation<AuthSessionResponse, RegisterUserParams>({
      query: (params) => ({
        method: "POST",
        url: `/users`,
        body: params
      })
    })
  })
});

export const {
  useCurrentSessionQuery,
  useLoginMutation,
  useLogoutMutation,
  useRegisterMutation
} = AuthService;
