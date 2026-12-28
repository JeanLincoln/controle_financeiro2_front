import { createListenerMiddleware } from "@reduxjs/toolkit";

import { apiServices } from "./middleware";
import type { RootState } from "./reducers";

const sessionCleanup = createListenerMiddleware<RootState>();

sessionCleanup.startListening({
  predicate: (_, current, previous) =>
    current.auth.sessionVersion !== previous.auth.sessionVersion,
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
  }
});

export const sessionCleanupMiddleware = sessionCleanup.middleware;
