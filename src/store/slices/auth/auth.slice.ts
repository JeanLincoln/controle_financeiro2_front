import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import type { User } from "@/entities/user.entity";

export interface AuthState {
  user: User | null;
  sessionVersion: number;
}

type UserProfileData = Pick<
  User,
  "firstName" | "lastName" | "email" | "birthDate"
>;

const initialState: AuthState = {
  user: null,
  sessionVersion: 0
};

export const selectSessionVersion = ({ auth }: { auth: AuthState }) =>
  auth.sessionVersion;

export const selectSessionKey = ({ auth }: { auth: AuthState }) =>
  auth.user ? `${auth.user.id}:${auth.sessionVersion}` : null;

export const AuthSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    login: (state: AuthState, action: PayloadAction<User>) => {
      state.user = action.payload;
      state.sessionVersion += 1;
    },
    updateUser: (state: AuthState, action: PayloadAction<UserProfileData>) => {
      if (state.user) {
        state.user = {
          ...state.user,
          ...action.payload
        };
      }
    },
    logout: (state: AuthState) => {
      state.user = null;
      state.sessionVersion += 1;
    }
  }
});

export const AuthReducer = AuthSlice.reducer;
export const AuthActions = AuthSlice.actions;
