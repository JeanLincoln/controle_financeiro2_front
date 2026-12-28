import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import type { AuthSessionResponse } from "@/store/services/auth/authService.types";

interface AuthState {
  user: AuthSessionResponse | null;
  sessionChecked: boolean;
  sessionVersion: number;
}

const initialState: AuthState = {
  user: null,
  sessionChecked: false,
  sessionVersion: 0
};

export const selectSessionVersion = ({ auth }: { auth: AuthState }) =>
  auth.sessionVersion;

export const selectSessionKey = ({ auth }: { auth: AuthState }) =>
  auth.user ? `${auth.user.id}:${auth.sessionVersion}` : null;

export const selectCanReadOwnProfile = ({ auth }: { auth: AuthState }) =>
  auth.user?.permissions.includes("platform.profile.read_own") ?? false;

export const selectCanUpdateOwnProfile = ({ auth }: { auth: AuthState }) =>
  auth.user?.permissions.includes("platform.profile.update_own") ?? false;

export const AuthSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    login: (state, action: PayloadAction<AuthSessionResponse>) => {
      state.user = action.payload;
      state.sessionChecked = true;
      state.sessionVersion += 1;
    },
    confirmSession: (
      state,
      {
        payload
      }: PayloadAction<{
        version: number;
        user: AuthSessionResponse | null;
      }>
    ) => {
      if (state.sessionVersion !== payload.version) return;

      if (state.user && state.user.id !== payload.user?.id) {
        state.sessionVersion += 1;
      }
      state.user = payload.user;
      state.sessionChecked = true;
    },
    logout: (state: AuthState) => {
      state.user = null;
      state.sessionChecked = true;
      state.sessionVersion += 1;
    }
  }
});

export const AuthReducer = AuthSlice.reducer;
export const AuthActions = AuthSlice.actions;
