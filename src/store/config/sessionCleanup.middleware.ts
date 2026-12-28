import { createListenerMiddleware, isAnyOf } from "@reduxjs/toolkit";

import { AuthActions } from "@/store/slices/auth/auth.slice";

import { apiServices } from "./middleware";
import { clearPersistedSession } from "./persist-session";
import type { RootState } from "./reducers";

const sessionCleanup = createListenerMiddleware<RootState>();

sessionCleanup.startListening({
  matcher: isAnyOf(AuthActions.logout, AuthActions.login),
  effect: (_, { dispatch }) => {
    for (const service of apiServices) {
      const runningQueries = dispatch(service.util.getRunningQueriesThunk());
      runningQueries.forEach((query) => query.abort());
      const runningMutations = dispatch(
        service.util.getRunningMutationsThunk()
      );
      runningMutations.forEach((mutation) => mutation.abort());
      dispatch(service.util.resetApiState());
    }

    return clearPersistedSession();
  }
});

export const sessionCleanupMiddleware = sessionCleanup.middleware;
