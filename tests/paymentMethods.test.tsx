// @vitest-environment jsdom

import { MemoryRouter } from "react-router";
import { act, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";

import { TransactionForm } from "@/components/Form/Transaction/Transaction.form";
import type { PaymentMethod } from "@/entities/paymentMethod.entity";
import { TransactionService } from "@/store/services/transaction/transaction.service";
import { AuthActions, selectSessionKey } from "@/store/slices/auth/auth.slice";

import {
  account,
  archivedMethod,
  categoryListResponse,
  cleanUpPrivateFinance,
  creditCard,
  expense,
  origin,
  pageResponse,
  paymentMethod,
  renderPrivateFinance,
  subCategory
} from "./privateFinance.fixture";

vi.hoisted(() => {
  vi.stubEnv("VITE_API_URL", "https://api.example.test");
});

afterEach(() => {
  cleanUpPrivateFinance();
  Reflect.deleteProperty(HTMLElement.prototype, "scrollIntoView");
});

async function openPaymentStep(
  user: ReturnType<typeof userEvent.setup>,
  isCreating = false
) {
  const transaction = {
    ...expense,
    transactionDate: new Date(expense.transactionDate),
    createdAt: new Date(expense.createdAt),
    updatedAt: new Date(expense.updatedAt)
  };
  const store = renderPrivateFinance(
    <MemoryRouter>
      <TransactionForm
        transaction={isCreating ? undefined : transaction}
        onSuccess={vi.fn()}
      />
    </MemoryRouter>
  );
  if (isCreating) {
    await user.type(
      screen.getByRole("textbox", { name: /^Nome/ }),
      expense.name
    );
    await user.click(screen.getByRole("textbox", { name: /^Valor/ }));
    await user.paste("20,35");
  }
  await user.click(screen.getByRole("button", { name: "Avançar" }));
  await screen.findByRole("heading", { name: "Método de pagamento" });
  return store;
}

function relationResponse(pathname: string) {
  if (pathname === "/origin") return pageResponse([origin]);
  if (pathname === "/categories") return categoryListResponse();
  if (pathname === "/sub-categories") return pageResponse([subCategory]);
}

async function openMethodAction(
  user: ReturnType<typeof userEvent.setup>,
  method: string,
  action: string
) {
  const menu = screen.getByRole("button", {
    name: `Mais ações para ${method}`
  });
  menu.focus();
  await user.keyboard("{Enter}");
  await user.click(await screen.findByRole("menuitem", { name: action }));
}

async function selectAppearance(
  user: ReturnType<typeof userEvent.setup>,
  dialog: HTMLElement,
  { color, icon }: Pick<PaymentMethod, "color" | "icon">
) {
  await user.click(
    within(dialog).getByRole("button", { name: /^Cor selecionada/ })
  );
  await user.click(
    await screen.findByRole("button", { name: color.toUpperCase() })
  );
  await user.click(within(dialog).getByRole("button", { name: /^Ícone,/ }));
  await user.type(
    await screen.findByRole("combobox", { name: "Buscar ícones" }),
    icon
  );
  await user.click(await screen.findByRole("option", { name: icon }));
}

test("mostra falha, permite repetir a consulta e pagina os métodos ativos", async () => {
  const extra = { ...paymentMethod, id: 25, name: "Transferência" };
  const firstPage = {
    page: 1,
    lastPage: 2,
    total: 3,
    totalPages: 2,
    hasNext: true
  };
  const catalog = vi.fn((params: URLSearchParams) => {
    if (params.get("page") === "2") {
      return pageResponse([extra], { page: 2, hasPrevious: true });
    }
    return pageResponse([paymentMethod, creditCard], firstPage);
  });
  catalog.mockReturnValueOnce(
    Response.json({ message: "Indisponível" }, { status: 503 })
  );
  vi.stubGlobal("fetch", (request: Request) => {
    expect(request.credentials).toBe("include");
    const { pathname, searchParams } = new URL(request.url);
    if (pathname !== "/payment-methods")
      return Promise.resolve(relationResponse(pathname));
    return Promise.resolve(catalog(searchParams));
  });

  const user = userEvent.setup();
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe = vi.fn();
      disconnect = vi.fn();
    }
  );
  await openPaymentStep(user);
  expect((await screen.findByRole("alert")).textContent).toContain(
    "Não foi possível carregar os métodos de pagamento."
  );
  expect(screen.queryByText("Nenhum método ativo.")).toBeNull();

  await user.click(screen.getByRole("button", { name: "Tentar novamente" }));
  await screen.findByText(creditCard.name);
  expect(screen.getByText(paymentMethod.name)).toBeDefined();
  expect(
    screen.queryByRole("button", { name: archivedMethod.name })
  ).toBeNull();
  await user.click(screen.getByRole("button", { name: "Carregar mais" }));
  await screen.findByText(extra.name);
  expect(catalog.mock.lastCall?.[0].get("page")).toBe("2");
});

test("busca o catálogo novamente ao trocar de conta, com cache isolado", async () => {
  const methodFromOtherAccount = {
    ...paymentMethod,
    id: 34,
    name: "Dinheiro da segunda conta"
  };
  const fetch = vi
    .fn<(request: Request) => Promise<Response>>()
    .mockResolvedValueOnce(pageResponse([paymentMethod]))
    .mockResolvedValueOnce(pageResponse([methodFromOtherAccount]));
  vi.stubGlobal("fetch", (request: Request) => {
    const { pathname } = new URL(request.url);
    return pathname === "/payment-methods"
      ? fetch(request)
      : Promise.resolve(relationResponse(pathname));
  });
  const store = await openPaymentStep(userEvent.setup(), true);
  await screen.findByText(paymentMethod.name);

  act(() => {
    store.dispatch(
      AuthActions.login({ ...account, id: 2, email: "bia@example.test" })
    );
  });

  await screen.findByText(methodFromOtherAccount.name);
  expect(screen.queryByText(paymentMethod.name)).toBeNull();
  expect(fetch).toHaveBeenCalledTimes(2);
  for (const [request] of fetch.mock.calls) {
    expect(new URL(request.url).pathname).toBe("/payment-methods");
    expect(request.cache).toBe("no-store");
  }
});

test("cria, seleciona, edita e arquiva no formulário, atualizando lançamentos em cache", async () => {
  Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
    configurable: true,
    value: vi.fn()
  });
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
    }
  );
  const appearance = { color: "#8b5cf6", icon: "WalletCards" };
  const editedAppearance = { color: "#22c55e", icon: "Banknote" };
  let methods: PaymentMethod[] = [paymentMethod, creditCard];
  const recordedWrites: Array<{
    method: string;
    path: string;
    body?: unknown;
  }> = [];
  const fetch = vi.fn(async (request: Request) => {
    const { pathname } = new URL(request.url);
    if (pathname === `/transaction/${expense.id}`) {
      const current = methods.find(({ id }) => id === paymentMethod.id);
      return Response.json({ ...expense, paymentMethod: current });
    }
    if (pathname === "/payment-methods" && request.method === "GET") {
      return pageResponse(methods.filter(({ isActive }) => isActive));
    }
    if (pathname === "/payment-methods" && request.method === "POST") {
      const body = await request.json();
      recordedWrites.push({ method: request.method, path: pathname, body });
      if (body.name === paymentMethod.name) {
        return Response.json({ message: "Nome ocupado" }, { status: 409 });
      }
      const created = { ...body, id: 17, isActive: true };
      methods = [...methods, created];
      return Response.json(created, { status: 201 });
    }
    if (
      pathname === `/payment-methods/${paymentMethod.id}` &&
      request.method === "PUT"
    ) {
      const body = await request.json();
      recordedWrites.push({ method: request.method, path: pathname, body });
      methods = methods.map((method) =>
        method.id === paymentMethod.id ? { ...method, ...body } : method
      );
      return new Response(null, { status: 200 });
    }
    if (
      pathname === `/payment-methods/${paymentMethod.id}` &&
      request.method === "DELETE"
    ) {
      recordedWrites.push({ method: request.method, path: pathname });
      methods = methods.map((method) =>
        method.id === paymentMethod.id ? { ...method, isActive: false } : method
      );
      return new Response(null, { status: 204 });
    }
    return relationResponse(pathname) ?? new Response(null, { status: 404 });
  });
  vi.stubGlobal("fetch", fetch);

  const user = userEvent.setup();
  const store = await openPaymentStep(user, true);
  const sessionKey = selectSessionKey(store.getState());
  if (!sessionKey) throw new Error("Sessão de teste indisponível");
  const args = { sessionKey, params: { id: expense.id } };
  const transaction =
    TransactionService.endpoints.findTransactionById.select(args);
  await store.dispatch(
    TransactionService.endpoints.findTransactionById.initiate(args)
  );

  const trigger = screen.getByRole("button", {
    name: "Novo método de pagamento"
  });
  await user.click(trigger);
  const creation = await screen.findByRole("dialog", {
    name: "Novo método de pagamento"
  });
  const creationName = within(creation).getByRole("textbox", { name: "Nome" });
  const saveCreation = within(creation).getByRole("button", {
    name: "Salvar método"
  });
  await user.click(saveCreation);
  expect(
    await within(creation).findByText("Informe o nome do método de pagamento.")
  ).toBeDefined();
  expect(
    await within(creation).findByText("Selecione um ícone.")
  ).toBeDefined();
  expect(recordedWrites).toHaveLength(0);
  await selectAppearance(user, creation, appearance);
  await user.type(creationName, paymentMethod.name);
  await user.click(saveCreation);
  expect(
    await within(creation).findByText(
      "Já existe um método ativo com esse nome."
    )
  ).toBeDefined();
  await user.clear(creationName);
  await user.type(creationName, "  Transferência  ");
  await user.click(saveCreation);
  const createdOption = await screen.findByRole("button", {
    name: "Transferência"
  });
  expect(createdOption.getAttribute("aria-pressed")).toBe("true");
  expect(createdOption.querySelector(".lucide-wallet-cards")).not.toBeNull();
  expect(
    createdOption.querySelector<HTMLElement>("span[style]")?.style
      .backgroundColor
  ).toBe("rgb(139, 92, 246)");
  expect(screen.queryByRole("dialog")).toBeNull();

  await openMethodAction(user, paymentMethod.name, "Editar");
  const edition = await screen.findByRole("dialog", {
    name: "Editar método de pagamento"
  });
  const editionName = within(edition).getByRole("textbox", { name: "Nome" });
  expect(
    within(edition).getByRole("button", { name: "Ícone, QrCode" })
  ).toBeDefined();
  expect(
    within(edition).getByRole("button", { name: "Cor selecionada, #06B6D4" })
  ).toBeDefined();
  await selectAppearance(user, edition, editedAppearance);
  await user.clear(editionName);
  await user.type(editionName, "Pix pessoal");
  await user.click(
    within(edition).getByRole("button", { name: "Salvar método" })
  );
  await screen.findByText("Pix pessoal");
  await waitFor(() =>
    expect(transaction(store.getState()).data?.paymentMethod).toMatchObject({
      name: "Pix pessoal",
      ...editedAppearance
    })
  );

  await user.click(screen.getByRole("button", { name: "Pix pessoal" }));
  await openMethodAction(user, "Pix pessoal", "Arquivar");
  const archive = await screen.findByRole("alertdialog", {
    name: "Arquivar método de pagamento?"
  });
  await user.click(
    within(archive).getByRole("button", { name: "Arquivar método" })
  );
  await waitFor(() => expect(screen.queryByText("Pix pessoal")).toBeNull());
  await waitFor(() =>
    expect(transaction(store.getState()).data?.paymentMethod.isActive).toBe(
      false
    )
  );

  await user.click(screen.getByRole("button", { name: "Avançar" }));
  await screen.findByText("Selecione um método de pagamento.");
  expect(
    screen.getByRole("heading", { name: "Método de pagamento" })
  ).toBeDefined();

  expect(recordedWrites).toEqual([
    {
      method: "POST",
      path: "/payment-methods",
      body: { name: paymentMethod.name, ...appearance }
    },
    {
      method: "POST",
      path: "/payment-methods",
      body: { name: "Transferência", ...appearance }
    },
    {
      method: "PUT",
      path: `/payment-methods/${paymentMethod.id}`,
      body: { name: "Pix pessoal", ...editedAppearance }
    },
    { method: "DELETE", path: `/payment-methods/${paymentMethod.id}` }
  ]);
});
