import type {
  BaseQueryFn,
  FetchArgs,
  FetchBaseQueryError,
  FetchBaseQueryMeta
} from "@reduxjs/toolkit/query";

import { AuthService, LOGOUT_CACHE_KEY } from "../services/auth/auth.service";
import {
  AuthActions,
  selectSessionKey,
  selectSessionVersion
} from "../slices/auth/auth.slice";
import { baseQuery } from "./fetch-base-query";
import type { RootState } from "./reducers";

type ExtraOptions = Record<string, unknown>;
type SessionFetchArgs = FetchArgs & { sessionKey?: string };
type SessionQueryMeta = Partial<FetchBaseQueryMeta> & {
  isCurrentSession: () => boolean;
};
const inactiveSessionError = {
  status: "CUSTOM_ERROR",
  error: "Inactive session"
} as const satisfies FetchBaseQueryError;

export function invalidatesSessionTag<Tag extends string>(tag: Tag) {
  return (
    _result: unknown,
    _error: unknown,
    _params: unknown,
    meta: SessionQueryMeta | undefined
  ): Tag[] => (meta?.isCurrentSession() ? [tag] : []);
}

function isSessionError(error: FetchBaseQueryError | undefined) {
  if (error?.status === 401) return true;

  const data = error?.data;
  return (
    error?.status === 403 &&
    typeof data === "object" &&
    data !== null &&
    "message" in data &&
    data.message === "Invalid token"
  );
}

export const baseQueryWithAuth: BaseQueryFn<
  SessionFetchArgs | string,
  unknown,
  FetchBaseQueryError,
  ExtraOptions,
  SessionQueryMeta
> = async (args, api, extraOptions) => {
  const state = api.getState() as RootState;
  const currentKey = selectSessionKey(state);
  const { sessionKey, ...request } =
    typeof args === "string" ? { url: args } : args;
  if (
    currentKey === null ||
    (api.type === "query" && currentKey !== sessionKey)
  ) {
    return { error: inactiveSessionError };
  }

  const sessionVersion = selectSessionVersion(state);
  const isCurrentSession = () =>
    !api.signal.aborted &&
    selectSessionVersion(api.getState() as RootState) === sessionVersion;

  const response = await baseQuery(
    { ...request, cache: "no-store" },
    api,
    extraOptions
  );
  if (!isCurrentSession()) return { error: inactiveSessionError };

  const result = {
    ...response,
    meta: { ...response.meta, isCurrentSession }
  };
  if (!isSessionError(result.error)) return result;

  const pendingLogout = api.dispatch(
    AuthService.util.getRunningMutationThunk("logout", LOGOUT_CACHE_KEY)
  );
  if (pendingLogout) await pendingLogout;

  const { auth } = api.getState() as RootState;

  if (auth.user && isCurrentSession()) {
    api.dispatch(AuthActions.logout());
  }

  return result;
};
