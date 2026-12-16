import { fetchBaseQuery } from "@reduxjs/toolkit/query";

import { paramsSerializer } from "./paramSerializer";

export const baseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_API_URL,
  credentials: "include",
  paramsSerializer
});
