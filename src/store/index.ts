import {
  useDispatch,
  useSelector,
  type TypedUseSelectorHook
} from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { setupListeners } from "@reduxjs/toolkit/query";

import { apiServices } from "./config/middleware";
import { reducer } from "./config/reducers";
import { sessionCleanupMiddleware } from "./config/sessionCleanup.middleware";

export const makeStore = () => {
  return configureStore({
    reducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false })
        .prepend(sessionCleanupMiddleware)
        .concat(apiServices.map((service) => service.middleware))
  });
};

export const store = makeStore();
setupListeners(store.dispatch);

export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore["dispatch"];
export type IRootState = ReturnType<typeof store.getState>;

export const useAppDispatch: () => AppDispatch = useDispatch;
export const useAppSelector: TypedUseSelectorHook<IRootState> = useSelector;
