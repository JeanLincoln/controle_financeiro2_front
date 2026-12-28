import {
  useDispatch,
  useSelector,
  type TypedUseSelectorHook
} from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { setupListeners } from "@reduxjs/toolkit/query";
import { persistReducer, persistStore } from "redux-persist";

import { apiServices } from "./config/middleware";
import { persistSessionConfig } from "./config/persist-session";
import { reducer } from "./config/reducers";
import { sessionCleanupMiddleware } from "./config/sessionCleanup.middleware";

export const makeStore = () => {
  return configureStore({
    reducer: persistReducer(persistSessionConfig, reducer),
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false })
        .prepend(sessionCleanupMiddleware)
        .concat(apiServices.map((service) => service.middleware))
  });
};

export const store = makeStore();
export const persistor = persistStore(store);
setupListeners(store.dispatch);

export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore["dispatch"];
export type IRootState = ReturnType<typeof store.getState>;

export const useAppDispatch: () => AppDispatch = useDispatch;
export const useAppSelector: TypedUseSelectorHook<IRootState> = useSelector;
