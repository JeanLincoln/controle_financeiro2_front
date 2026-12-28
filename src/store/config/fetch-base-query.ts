import { fetchBaseQuery } from "@reduxjs/toolkit/query";

import { paramsSerializer } from "./paramSerializer";

export const baseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_API_URL,
  credentials: "include",
  paramsSerializer
});

export function isSessionError(error: unknown) {
  if (!error || typeof error !== "object" || !("status" in error)) return false;
  if (error.status === 401) return true;
  const data = "data" in error ? error.data : undefined;
  return (
    error.status === 403 &&
    typeof data === "object" &&
    data !== null &&
    "message" in data &&
    data.message === "Invalid token"
  );
}
