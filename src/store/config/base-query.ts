import type {
  BaseQueryFn,
  FetchArgs,
  FetchBaseQueryError
} from "@reduxjs/toolkit/query";

import { AuthService, LOGOUT_CACHE_KEY } from "../services/auth/auth.service";
import { AuthActions } from "../slices/auth/auth.slice";
import { baseQuery } from "./fetch-base-query";
import type { RootState } from "./reducers";

type ExtraOptions = Record<string, unknown>;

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
  FetchArgs | string,
  unknown,
  FetchBaseQueryError,
  ExtraOptions
> = async (args, api, extraOptions) => {
  const result = await baseQuery(args, api, extraOptions);
  if (api.signal.aborted || !isSessionError(result.error)) return result;

  const pendingLogout = api.dispatch(
    AuthService.util.getRunningMutationThunk("logout", LOGOUT_CACHE_KEY)
  );
  if (pendingLogout) await pendingLogout;

  const { auth } = api.getState() as RootState;

  if (auth.user && !api.signal.aborted) {
    api.dispatch(AuthActions.logout());
  }

  return result;
};
