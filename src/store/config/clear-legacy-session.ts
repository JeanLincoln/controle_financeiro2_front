import { purgeStoredState } from "redux-persist";
import storage from "redux-persist/lib/storage";

export const clearLegacySession = () =>
  purgeStoredState({ key: "root", storage });
