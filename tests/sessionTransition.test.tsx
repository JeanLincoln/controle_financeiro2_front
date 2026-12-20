// @vitest-environment jsdom

import { Provider } from "react-redux";
import { createMemoryRouter, RouterProvider } from "react-router";
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import { afterEach, expect, test, vi } from "vitest";

import { DefaultLayout } from "@/components/Layouts/DefaultLayout/DefaultLayout.component";
import type { User } from "@/entities/user.entity";
import { LoginForm } from "@/screens/Login/components/LoginForm/LoginForm.component";
import { makeStore } from "@/store";
import { useGetTransactionGraphData } from "@/store/requests/dashboard/useGetTransactionGraphData.request";
import { AuthActions } from "@/store/slices/auth/auth.slice";

vi.hoisted(() => {
  vi.stubEnv("VITE_API_URL", "https://api.example.test");
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const date = new Date("2026-12-01T00:00:00Z");
const firstUser: User = {
  id: 1,
  firstName: "Ana",
  lastName: "Teste",
  email: "ana@example.test",
  createdAt: date,
  updatedAt: date
};
const secondUser: User = {
  ...firstUser,
  id: 2,
  firstName: "Beatriz",
  email: "beatriz@example.test"
};

function Dashboard() {
  const { graphData } = useGetTransactionGraphData();
  return <h1>{graphData ? "Gráfico carregado" : "Dashboard"}</h1>;
}

function renderApp(user?: User) {
  const store = makeStore();
  if (user) store.dispatch(AuthActions.login(user));
  const router = createMemoryRouter([
    {
      path: "/",
      element: <DefaultLayout />,
      children: [{ index: true, element: <Dashboard /> }]
    },
    { path: "/auth/login", element: <LoginForm /> }
  ]);

  render(
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>
  );
}

function deferResponse() {
  const resolve = vi.fn<(response: Response) => void>();
  const promise = new Promise<Response>((finish) => {
    resolve.mockImplementation(finish);
  });
  return { promise, resolve };
}

test("abre o login sem buscar dados privados quando não há sessão", async () => {
  const fetch = vi.fn<typeof globalThis.fetch>();
  vi.stubGlobal("fetch", fetch);

  renderApp();

  await screen.findByRole("button", { name: "Entrar" });
  expect(fetch).not.toHaveBeenCalled();
});

test("redireciona para o login quando o dashboard recebe 401 sem logout pendente", async () => {
  const fetch = vi.fn((request: Request) => {
    if (new URL(request.url).pathname !== "/dashboard/transaction-graph") {
      throw new Error(`Requisição inesperada: ${request.url}`);
    }
    return Promise.resolve(
      Response.json({ message: "Unauthorized" }, { status: 401 })
    );
  });
  vi.stubGlobal("fetch", fetch);

  renderApp(firstUser);

  await screen.findByRole("button", { name: "Entrar" });
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(screen.queryByRole("heading", { name: "Dashboard" })).toBeNull();
});

test("aguarda o logout quando uma consulta recebe 401 e busca novamente no próximo login", async () => {
  const graph = deferResponse();
  const logout = deferResponse();
  const graphRequest = vi
    .fn<() => Promise<Response>>()
    .mockReturnValueOnce(graph.promise)
    .mockImplementationOnce(() => Promise.resolve(Response.json({ data: [] })));
  const logoutRequest = vi.fn(() => logout.promise);
  const fetch = vi.fn((request: Request) => {
    switch (new URL(request.url).pathname) {
      case "/dashboard/transaction-graph":
        return graphRequest();
      case "/auth/logout":
        return logoutRequest();
      case "/auth/login":
        return Promise.resolve(Response.json(secondUser));
      default:
        throw new Error(`Requisição inesperada: ${request.url}`);
    }
  });
  vi.stubGlobal("fetch", fetch);
  const errorToast = vi.spyOn(toast, "error");
  const user = userEvent.setup();

  renderApp(firstUser);
  await waitFor(() => expect(graphRequest).toHaveBeenCalledTimes(1));
  await user.click(screen.getByRole("button", { name: "Logout" }));
  await waitFor(() => expect(logoutRequest).toHaveBeenCalledTimes(1));

  await act(async () => {
    graph.resolve(Response.json({ message: "Unauthorized" }, { status: 401 }));
  });
  expect(screen.queryByRole("button", { name: "Entrar" })).toBeNull();
  expect(errorToast).not.toHaveBeenCalled();

  logout.resolve(new Response(null, { status: 200 }));
  const signIn = await screen.findByRole("button", { name: "Entrar" });
  await user.type(
    screen.getByRole("textbox", { name: "E-mail" }),
    secondUser.email
  );
  await user.type(screen.getByLabelText("Senha"), "Teste12345!");
  await user.click(signIn);

  await screen.findByRole("heading", { name: "Gráfico carregado" });
  expect(graphRequest).toHaveBeenCalledTimes(2);
  expect(errorToast).not.toHaveBeenCalled();
});
