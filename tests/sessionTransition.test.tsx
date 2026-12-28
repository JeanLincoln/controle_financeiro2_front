// @vitest-environment jsdom

import { Provider } from "react-redux";
import { createMemoryRouter, RouterProvider } from "react-router";
import {
  act,
  cleanup,
  render,
  renderHook,
  screen,
  waitFor
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import { afterEach, expect, test, vi } from "vitest";

import { DefaultLayout } from "@/components/Layouts/DefaultLayout/DefaultLayout.component";
import { SessionGate } from "@/components/Layouts/SessionGate/SessionGate.component";
import { LoginForm } from "@/screens/Login/components/LoginForm/LoginForm.component";
import { ProfileScreen } from "@/screens/Profile/Profile.screen";
import { RegisterForm } from "@/screens/Register/components/RegisterForm/RegisterForm.component";
import { makeStore } from "@/store";
import { clearLegacySession } from "@/store/config/clear-legacy-session";
import { useGetTransactionGraphData } from "@/store/requests/dashboard/useGetTransactionGraphData.request";
import { useUserUpdate } from "@/store/requests/user/useUserUpdate.request";
import { AuthService } from "@/store/services/auth/auth.service";
import type { AuthSessionResponse } from "@/store/services/auth/authService.types";
import { DashboardService } from "@/store/services/dashboard/dashboard.service";
import { UserService } from "@/store/services/user/user.service";
import { AuthActions, selectSessionKey } from "@/store/slices/auth/auth.slice";

vi.hoisted(() => {
  vi.stubEnv("VITE_API_URL", "https://api.example.test");
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  window.localStorage.removeItem("persist:root");
});

const date = "2026-12-01T00:00:00.000Z";
const firstUser = {
  id: 1,
  firstName: "Ana",
  lastName: "Teste",
  email: "ana@example.test",
  createdAt: date,
  updatedAt: date,
  permissions: ["platform.profile.read_own", "platform.profile.update_own"]
} satisfies AuthSessionResponse;
const secondUser = {
  ...firstUser,
  id: 2,
  firstName: "Beatriz",
  email: "beatriz@example.test"
};

function Dashboard() {
  const { graphData } = useGetTransactionGraphData();
  return (
    <>
      <h1>{graphData ? "Gráfico carregado" : "Dashboard"}</h1>
      {graphData?.data.map(({ date, balance }) => (
        <p key={date}>Saldo {balance}</p>
      ))}
    </>
  );
}

function renderApp(
  user?: AuthSessionResponse,
  { withSessionCheck = false, path = "/" } = {}
) {
  const store = makeStore();
  if (user) store.dispatch(AuthActions.login(user));
  const router = createMemoryRouter(
    [
      {
        path: "/",
        element: <DefaultLayout />,
        children: [
          { index: true, element: <Dashboard /> },
          { path: "profile", element: <ProfileScreen /> }
        ]
      },
      { path: "/auth/login", element: <LoginForm /> },
      { path: "/auth/register", element: <RegisterForm /> }
    ],
    { initialEntries: [path] }
  );

  const view = <RouterProvider router={router} />;
  render(
    <Provider store={store}>
      {withSessionCheck ? <SessionGate>{view}</SessionGate> : view}
    </Provider>
  );
  return store;
}

function deferResponse() {
  const resolve = vi.fn<(response: Response) => void>();
  const promise = new Promise<Response>((finish) => {
    resolve.mockImplementation(finish);
  });
  return { promise, resolve };
}

function graphResponse(balance: number) {
  return Response.json({
    data: [{ date: "2026-12-01", expense: 0, income: balance, balance }]
  });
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

  const store = renderApp(firstUser);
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
  expect(store.getState().auth.user).toEqual(secondUser);
  expect(errorToast).not.toHaveBeenCalled();
});

test("limpa o armazenamento antigo e espera o servidor antes de abrir uma rota privada", async () => {
  const legacyState = makeStore().getState();
  const serviceKeys = Object.keys(legacyState).filter((key) =>
    key.endsWith("-service")
  );
  window.localStorage.setItem(
    "persist:root",
    JSON.stringify({
      ...Object.fromEntries(
        serviceKeys.map((key) => [
          key,
          JSON.stringify({ queries: { old: { data: "saldo antigo" } } })
        ])
      ),
      auth: JSON.stringify({
        user: { ...firstUser, permissions: ["obsolete"] }
      }),
      _persist: JSON.stringify({ version: -1, rehydrated: true })
    })
  );
  window.localStorage.setItem("theme", "dark");

  const confirmation = deferResponse();
  const fetch = vi.fn((request: Request) => {
    switch (new URL(request.url).pathname) {
      case "/auth/me":
        expect(window.localStorage.getItem("persist:root")).toBeNull();
        expect(request.credentials).toBe("include");
        return confirmation.promise;
      case "/dashboard/transaction-graph":
        return Promise.resolve(graphResponse(200));
      default:
        throw new Error("Requisição inesperada: " + request.url);
    }
  });
  vi.stubGlobal("fetch", fetch);

  try {
    await clearLegacySession();
    const store = renderApp(undefined, { withSessionCheck: true });
    expect(await screen.findByRole("status")).toHaveProperty(
      "textContent",
      "Verificando sua sessão..."
    );
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));
    expect(store.getState().auth.user).toBeNull();
    expect(screen.queryByRole("heading", { name: "Dashboard" })).toBeNull();

    confirmation.resolve(Response.json(secondUser));
    await screen.findByText("Saldo 200");
    expect(store.getState().auth.user).toEqual(secondUser);
    expect(window.localStorage.getItem("persist:root")).toBeNull();
    expect(window.localStorage.getItem("theme")).toBe("dark");
  } finally {
    window.localStorage.removeItem("theme");
  }
});

test("descarta armazenamento antigo corrompido e abre o login sem cookie", async () => {
  window.localStorage.setItem("persist:root", "{dados inválidos");
  const fetch = vi.fn(async (request: Request) => {
    expect(new URL(request.url).pathname).toBe("/auth/me");
    return Response.json({ message: "Unauthorized" }, { status: 401 });
  });
  vi.stubGlobal("fetch", fetch);

  await clearLegacySession();
  const store = renderApp(undefined, { withSessionCheck: true });
  await screen.findByRole("button", { name: "Entrar" });
  expect(store.getState().auth.user).toBeNull();
  expect(window.localStorage.getItem("persist:root")).toBeNull();
  expect(fetch).toHaveBeenCalledTimes(1);
});

test("permite repetir a confirmação quando a API está indisponível", async () => {
  const operator = userEvent.setup();
  const fetch = vi
    .fn<typeof globalThis.fetch>()
    .mockImplementationOnce(async () =>
      Response.json({ message: "Internal Server Error" }, { status: 500 })
    )
    .mockImplementationOnce(async () =>
      Response.json({ message: "Invalid token" }, { status: 403 })
    );
  vi.stubGlobal("fetch", fetch);

  const store = renderApp(undefined, { withSessionCheck: true });
  expect(await screen.findByRole("alert")).toHaveProperty(
    "textContent",
    "Não foi possível verificar sua sessão."
  );
  expect(screen.queryByRole("button", { name: "Entrar" })).toBeNull();
  await operator.click(
    screen.getByRole("button", { name: "Tentar novamente" })
  );
  await screen.findByRole("button", { name: "Entrar" });
  expect(store.getState().auth.user).toBeNull();
  expect(fetch).toHaveBeenCalledTimes(2);
});

test("usa a sessão e as permissões devolvidas pelo cadastro", async () => {
  const operator = userEvent.setup();
  const fetch = vi.fn(async (request: Request) => {
    switch (new URL(request.url).pathname) {
      case "/users":
        expect(request.method).toBe("POST");
        return Response.json(firstUser, { status: 201 });
      case "/dashboard/transaction-graph":
        return graphResponse(200);
      default:
        throw new Error("Requisição inesperada: " + request.url);
    }
  });
  vi.stubGlobal("fetch", fetch);
  const store = renderApp(undefined, { path: "/auth/register" });

  await operator.type(
    screen.getByRole("textbox", { name: /Primeiro Nome/i }),
    firstUser.firstName
  );
  await operator.type(
    screen.getByRole("textbox", { name: /Sobrenome/i }),
    firstUser.lastName
  );
  await operator.type(
    screen.getByRole("textbox", { name: /E-mail/i }),
    firstUser.email
  );
  await operator.type(screen.getByLabelText(/Senha/i), "Teste12345!");
  await operator.click(screen.getByRole("button", { name: "Enviar" }));

  await screen.findByText("Saldo 200");
  expect(store.getState().auth.user).toEqual(firstUser);
});

test("revalida as permissões ao voltar à página sem encerrar a sessão ao perder acesso ao perfil", async () => {
  const me = vi
    .fn<() => Response>()
    .mockImplementationOnce(() => Response.json(firstUser))
    .mockImplementationOnce(() =>
      Response.json({
        ...firstUser,
        permissions: ["platform.profile.read_own"]
      })
    )
    .mockImplementationOnce(() =>
      Response.json({ id: firstUser.id, permissions: [] })
    );
  const profile = vi
    .fn<() => Response>()
    .mockImplementationOnce(() =>
      Response.json({ ...firstUser, birthDate: "1995-02-03" })
    )
    .mockImplementationOnce(() =>
      Response.json({ message: "Forbidden" }, { status: 403 })
    );
  vi.stubGlobal(
    "fetch",
    vi.fn(async (request: Request) => {
      switch (new URL(request.url).pathname) {
        case "/auth/me":
          return me();
        case "/users/1":
          return profile();
        default:
          throw new Error("Requisição inesperada: " + request.url);
      }
    })
  );

  const store = renderApp(undefined, {
    withSessionCheck: true,
    path: "/profile"
  });
  await screen.findByRole("button", { name: "Salvar alterações" });

  act(() => {
    store.dispatch(AuthService.internalActions.onFocus());
  });
  await screen.findByText("Seu perfil está disponível para consulta.");
  expect(screen.getByText("03/02/1995")).toBeTruthy();
  expect(
    screen.queryByRole("button", { name: "Salvar alterações" })
  ).toBeNull();

  await act(async () => {
    const request = store.dispatch(
      UserService.endpoints.findUserById.initiate(
        {
          sessionKey: selectSessionKey(store.getState())!,
          params: { id: firstUser.id }
        },
        { forceRefetch: true, subscribe: false }
      )
    );
    await expect(request.unwrap()).rejects.toMatchObject({ status: 403 });
  });
  await screen.findByText(
    "Sua conta precisa de permissão para consultar o perfil."
  );
  expect(store.getState().auth.user).toEqual({
    id: firstUser.id,
    permissions: []
  });
  expect(screen.getByRole("button", { name: "Logout" })).toBeTruthy();
  expect(profile).toHaveBeenCalledTimes(2);
});

test("uma confirmação de sessão atrasada não substitui a conta que acabou de entrar", async () => {
  const previous = deferResponse();
  const me = vi
    .fn<() => Promise<Response>>()
    .mockReturnValueOnce(previous.promise)
    .mockImplementationOnce(async () => Response.json(secondUser));
  vi.stubGlobal(
    "fetch",
    vi.fn((request: Request) => {
      switch (new URL(request.url).pathname) {
        case "/auth/me":
          return me();
        case "/dashboard/transaction-graph":
          return Promise.resolve(graphResponse(200));
        default:
          throw new Error("Requisição inesperada: " + request.url);
      }
    })
  );

  const store = renderApp(firstUser, { withSessionCheck: true });
  await waitFor(() => expect(me).toHaveBeenCalledTimes(1));
  act(() => {
    store.dispatch(AuthActions.login(secondUser));
  });
  await waitFor(() => expect(me).toHaveBeenCalledTimes(2));
  await act(async () => {
    previous.resolve(Response.json(firstUser));
  });
  expect(store.getState().auth.user).toEqual(secondUser);
  expect(screen.getByRole("link", { name: "Perfil de Beatriz" })).toBeTruthy();
});

test("trocar de conta descarta a tela e o cache anteriores e revalida a consulta no retorno da conexão", async () => {
  const pending = deferResponse();
  const fetch = vi
    .fn<typeof globalThis.fetch>()
    .mockImplementationOnce(async () => graphResponse(101))
    .mockReturnValueOnce(pending.promise)
    .mockImplementationOnce(async () => graphResponse(203));
  vi.stubGlobal("fetch", fetch);
  const store = renderApp(firstUser);
  await screen.findByText("Saldo 101");
  const originalKey = Object.keys(
    store.getState()[DashboardService.reducerPath].queries
  )[0];
  expect(originalKey).toContain(
    `"sessionKey":"${selectSessionKey(store.getState())}"`
  );

  act(() => {
    store.dispatch(AuthActions.login(secondUser));
  });
  await waitFor(() => expect(fetch).toHaveBeenCalledTimes(2));
  expect(screen.queryByText("Saldo 101")).toBeNull();
  expect(
    store.getState()[DashboardService.reducerPath].queries[originalKey]
  ).toBeUndefined();
  expect(
    Object.keys(store.getState()[DashboardService.reducerPath].queries)[0]
  ).toContain(`"sessionKey":"${selectSessionKey(store.getState())}"`);
  const request = fetch.mock.calls[1][0] as Request;
  expect(new URL(request.url).searchParams.has("sessionKey")).toBe(false);
  expect(request.cache).toBe("no-store");
  pending.resolve(graphResponse(202));
  await screen.findByText("Saldo 202");

  act(() => {
    store.dispatch(DashboardService.internalActions.onOnline());
  });
  await screen.findByText("Saldo 203");
  expect(fetch).toHaveBeenCalledTimes(3);
});

test("um 401 tardio de outra sessão é descartado e um 403 comum mantém a sessão atual", async () => {
  const previous = deferResponse();
  const fetch = vi
    .fn<typeof globalThis.fetch>()
    .mockReturnValueOnce(previous.promise)
    .mockImplementationOnce(async () =>
      Response.json({ message: "Forbidden" }, { status: 403 })
    );
  vi.stubGlobal("fetch", fetch);
  const store = renderApp(firstUser);
  await waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));
  const oldSessionKey = selectSessionKey(store.getState())!;
  act(() => {
    store.dispatch(AuthActions.login(secondUser));
  });
  await waitFor(() => {
    const values = Object.values(
      store.getState()[DashboardService.reducerPath].queries
    );
    expect(values[0]).toMatchObject({ error: { status: 403 } });
  });

  await act(async () => {
    previous.resolve(
      Response.json({ message: "Unauthorized" }, { status: 401 })
    );
  });
  const oldRequest = store.dispatch(
    DashboardService.endpoints.transactionsGraph.initiate(
      {
        sessionKey: oldSessionKey,
        params: { startDate: "2026-12-01", endDate: "2026-12-02" }
      },
      { subscribe: false }
    )
  );
  await expect(oldRequest.unwrap()).rejects.toMatchObject({
    status: "CUSTOM_ERROR"
  });
  expect(fetch).toHaveBeenCalledTimes(2);
  expect(store.getState().auth.user?.id).toBe(secondUser.id);
  expect(screen.queryByRole("button", { name: "Entrar" })).toBeNull();
});

test.each([firstUser, secondUser])(
  "descarta a atualização de perfil antiga ao iniciar outra sessão para $firstName",
  async (nextUser) => {
    const pending = deferResponse();
    const fetch = vi
      .fn<typeof globalThis.fetch>()
      .mockReturnValueOnce(pending.promise)
      .mockImplementationOnce(async () => Response.json(nextUser));
    vi.stubGlobal("fetch", fetch);
    const errorToast = vi.spyOn(toast, "error");
    const successToast = vi.spyOn(toast, "success");
    const store = makeStore();
    store.dispatch(AuthActions.login(firstUser));
    const firstSessionKey = selectSessionKey(store.getState());
    const updateProfile = vi.fn();
    const { result } = renderHook(
      () => useUserUpdate({ successCallback: updateProfile }),
      {
        wrapper: ({ children }) => <Provider store={store}>{children}</Provider>
      }
    );

    const profile = {
      firstName: "Nome desatualizado",
      lastName: firstUser.lastName,
      email: firstUser.email,
      password: "SenhaSintetica123"
    };
    let update: Promise<void> | undefined;
    const updateFromPreviousSession = result.current.handleUpdateUser;
    act(() => {
      update = updateFromPreviousSession(profile);
    });
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));
    act(() => {
      store.dispatch(AuthActions.login(nextUser));
    });
    const sessionKey = selectSessionKey(store.getState())!;
    expect(sessionKey).not.toBe(firstSessionKey);
    const query = store.dispatch(
      UserService.endpoints.findUserById.initiate({
        sessionKey,
        params: { id: nextUser.id }
      })
    );
    await query.unwrap();

    await act(async () => {
      await updateFromPreviousSession(profile);
      pending.resolve(new Response(null, { status: 200 }));
      await update;
    });
    expect(updateProfile).not.toHaveBeenCalled();
    expect(successToast).not.toHaveBeenCalled();
    expect(errorToast).not.toHaveBeenCalled();
    expect(store.getState().auth.user?.firstName).toBe(nextUser.firstName);
    expect(fetch).toHaveBeenCalledTimes(2);
    query.unsubscribe();
  }
);

test("uma alteração na sessão atual revalida o perfil em cache", async () => {
  const updatedUser = { ...firstUser, firstName: "Nome atualizado" };
  const fetch = vi
    .fn<typeof globalThis.fetch>()
    .mockImplementationOnce(async () => Response.json(firstUser))
    .mockImplementationOnce(async () => new Response(null, { status: 200 }))
    .mockImplementationOnce(async () => Response.json(updatedUser));
  vi.stubGlobal("fetch", fetch);
  const store = makeStore();
  store.dispatch(AuthActions.login(firstUser));
  const args = {
    sessionKey: selectSessionKey(store.getState())!,
    params: { id: firstUser.id }
  };
  const query = store.dispatch(
    UserService.endpoints.findUserById.initiate(args)
  );

  try {
    await query.unwrap();
    await store
      .dispatch(
        UserService.endpoints.updateUser.initiate({
          firstName: updatedUser.firstName,
          lastName: updatedUser.lastName,
          email: updatedUser.email,
          password: "SenhaSintetica123"
        })
      )
      .unwrap();
    await waitFor(() => {
      const cached = UserService.endpoints.findUserById.select(args)(
        store.getState()
      );
      expect(cached.data?.firstName).toBe(updatedUser.firstName);
    });
    expect(fetch).toHaveBeenCalledTimes(3);
  } finally {
    query.unsubscribe();
  }
});
