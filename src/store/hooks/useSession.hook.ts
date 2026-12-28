import { useStore } from "react-redux";
import { skipToken } from "@reduxjs/toolkit/query";

import { useAppSelector, type IRootState } from "@/store";
import type { SessionQueryArgs } from "@/store/services/services.types";
import {
  selectSessionKey,
  selectSessionVersion
} from "@/store/slices/auth/auth.slice";
import { handleRequest } from "@/utils/handleRequest.utils";

type RequestOutcome<Data> = Awaited<ReturnType<typeof handleRequest<Data>>>;

export function useSessionQueryArgs<Params>(
  params: Params
): SessionQueryArgs<Params> | typeof skipToken {
  const sessionKey = useAppSelector(selectSessionKey);
  return sessionKey === null ? skipToken : { sessionKey, params };
}

export function useSessionRequest() {
  const store = useStore<IRootState>();
  const sessionVersion = useAppSelector(selectSessionVersion);
  const isCurrentSession = () =>
    selectSessionVersion(store.getState()) === sessionVersion;

  return async function runSessionRequest<Data, Result>(
    request: () => { unwrap: () => Promise<Data> },
    onResult: (outcome: RequestOutcome<Data>) => Result
  ) {
    if (!isCurrentSession()) return;
    const outcome = await handleRequest(request().unwrap());
    if (!isCurrentSession()) return;

    return onResult(outcome);
  };
}
