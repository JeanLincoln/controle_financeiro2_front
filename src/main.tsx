import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { RouterProvider } from "react-router";
import { setDefaultOptions } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Toaster } from "sonner";

import { SessionGate } from "./components/Layouts/SessionGate/SessionGate.component";

import "./index.css";

import { router } from "./routes";
import { store } from "./store";
import { clearLegacySession } from "./store/config/clear-legacy-session";

setDefaultOptions({ locale: ptBR });

void clearLegacySession()
  .catch(() => undefined)
  .then(() => {
    createRoot(document.getElementById("root")!).render(
      <StrictMode>
        <Provider store={store}>
          <SessionGate>
            <RouterProvider router={router} />
          </SessionGate>
          <Toaster position="top-right" />
        </Provider>
      </StrictMode>
    );
  });
