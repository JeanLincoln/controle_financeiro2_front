import {
  createTransform,
  getStoredState,
  purgeStoredState,
  type PersistConfig,
  type PersistedState
} from "redux-persist";
import storage from "redux-persist/lib/storage";

import type { User } from "@/entities/user.entity";
import { AuthSlice, type AuthState } from "@/store/slices/auth/auth.slice";

import type { RootState } from "./reducers";

type StoredAuth = { user: User | null };

const storageConfig = { key: "root", storage };

function sessionProfile(user?: User | null): User | null {
  if (!user || !Number.isInteger(user.id) || user.id <= 0) return null;

  const { id, firstName, lastName, email, birthDate, createdAt, updatedAt } =
    user;
  return { id, firstName, lastName, email, birthDate, createdAt, updatedAt };
}

export const persistSessionConfig: PersistConfig<RootState> = {
  ...storageConfig,
  version: 1,
  whitelist: [AuthSlice.name],
  transforms: [
    createTransform<AuthState, StoredAuth>(
      ({ user }) => ({ user: sessionProfile(user) }),
      (stored) => ({
        user: sessionProfile(stored?.user),
        sessionVersion: 0
      }),
      { whitelist: [AuthSlice.name] }
    )
  ],
  getStoredState: async (config) => {
    try {
      return (await getStoredState(config)) as PersistedState;
    } catch {
      await purgeStoredState(config);
    }
  },
  migrate: async (state, version) => {
    if (!state) return;

    const hasLegacySlices = Object.keys(state).some(
      (key) => key !== AuthSlice.name && key !== "_persist"
    );
    if (state._persist?.version !== version || hasLegacySlices) {
      await clearPersistedSession();
    }

    const { auth, _persist } = state as typeof state &
      Partial<Pick<RootState, "auth">>;
    const restored = {
      auth: auth ?? { user: null, sessionVersion: 0 },
      _persist
    };
    return restored;
  },
  stateReconciler: (inbound: Pick<RootState, "auth">, _original, reduced) =>
    reduced.auth.sessionVersion === 0
      ? { ...reduced, auth: inbound.auth }
      : reduced
};

export function clearPersistedSession() {
  return purgeStoredState(storageConfig);
}
