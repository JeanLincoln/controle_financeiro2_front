// @vitest-environment jsdom

import { MemoryRouter, Route, Routes } from "react-router";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import { afterEach, expect, onTestFinished, test, vi } from "vitest";

import {
  InstallmentScope,
  TransactionType
} from "@/entities/transaction.entity";
import { Balance } from "@/screens/Home/components/Balance/Balance.component";
import { TransactionFormScreen } from "@/screens/TransactionForm/TransactionForm.screen";
import type { BalanceResponse } from "@/store/services/dashboard/dashboardService.types";

import {
  category,
  cleanUpPrivateFinance,
  expense,
  origin,
  pageResponse,
  renderPrivateFinance,
  subCategory
} from "./privateFinance.fixture";

vi.hoisted(() => {
  vi.stubEnv("VITE_API_URL", "https://api.example.test");
});

afterEach(cleanUpPrivateFinance);

const createPath = "/transaction/new";
const expensePath = `/transaction/${expense.id}`;
const calendarDay = new Date(2025, 0, 31, 12);
const saveLabel = "Salvar transação";

function renderTransactionForm(path = createPath, withBalance = false) {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(calendarDay);
  renderPrivateFinance(
    <MemoryRouter initialEntries={[path]}>
      {withBalance && <Balance />}
      <Routes>
        <Route path={createPath} element={<TransactionFormScreen />} />
        <Route
          path="/transaction/:id/edit"
          element={<TransactionFormScreen />}
        />
        <Route path="/transaction" element={<h1>Transações</h1>} />
      </Routes>
    </MemoryRouter>
  );
}

function stubFormApi(onRequest?: (request: Request) => Response | undefined) {
  const fetch = vi.fn((request: Request) => {
    const { pathname } = new URL(request.url);
    const response = onRequest?.(request);
    if (response) return Promise.resolve(response);
    if (request.method === "GET") {
      if (pathname === "/origin")
        return Promise.resolve(pageResponse([origin]));
      if (pathname === "/categories")
        return Promise.resolve(pageResponse([category]));
      if (pathname === "/sub-categories")
        return Promise.resolve(pageResponse([subCategory]));
      if (pathname === expensePath)
        return Promise.resolve(Response.json(expense));
    }
    throw new Error(`Requisição inesperada: ${request.method} ${request.url}`);
  });
  vi.stubGlobal("fetch", fetch);
  return fetch;
}

async function enterExpense(
  user: ReturnType<typeof userEvent.setup>,
  amount: string
) {
  await user.type(screen.getByRole("textbox", { name: /^Nome/ }), expense.name);
  await user.click(screen.getByRole("textbox", { name: /^Valor/ }));
  await user.paste(amount);
  await user.click(await screen.findByRole("button", { name: origin.name }));
}

test("valida o cadastro e mantém o mínimo vigente de um centavo por parcela", async () => {
  const save = vi.fn(() =>
    Response.json({ groupId: 11, installmentsCount: 2 }, { status: 201 })
  );
  const fetch = stubFormApi((request) =>
    request.method === "POST" &&
    new URL(request.url).pathname === "/transaction"
      ? save()
      : undefined
  );
  const user = userEvent.setup();
  renderTransactionForm();

  await user.click(screen.getByRole("button", { name: saveLabel }));
  await screen.findByText("Informe o nome da transação.");
  await screen.findByText("Informe pelo menos R$ 0,01");
  await screen.findByText("Selecione uma origem para a transação.");
  expect(save).not.toHaveBeenCalled();

  await enterExpense(user, "0,01");
  await user.click(
    screen.getByRole("checkbox", { name: "Parcelar transação" })
  );
  await user.click(screen.getByRole("button", { name: saveLabel }));
  await screen.findByText(
    "Cada parcela deve valer pelo menos R$ 0,01 e ter data entre 1900 e 9999."
  );
  expect(save).not.toHaveBeenCalled();

  await user.click(screen.getByRole("textbox", { name: /^Valor total/ }));
  await user.paste("0,02");
  const preview = await screen.findByRole("region", {
    name: "Prévia das parcelas"
  });
  expect(
    within(preview).getByRole("cell", { name: "28/02/2025" })
  ).toBeDefined();
  expect(
    within(preview).getAllByRole("cell", { name: /^R\$\s0,01$/ })
  ).toHaveLength(2);

  await user.click(screen.getByRole("button", { name: saveLabel }));
  await screen.findByRole("heading", { name: "Transações" });

  const writes = fetch.mock.calls
    .map(([request]) => request)
    .filter(({ method }) => method === "POST");
  expect(writes).toHaveLength(1);
  expect(await writes[0].json()).toEqual({
    name: expense.name,
    description: "",
    amount: 0.02,
    type: TransactionType.EXPENSE,
    transactionDate: "2025-01-31",
    originId: origin.id,
    categoriesIds: [],
    subCategoriesIds: [],
    installments: { count: 2 },
    idempotencyKey: expect.stringMatching(/^[\da-f-]{36}$/i)
  });
});

test("confirma duplicidade com a mesma chave e os mesmos dados do cadastro avulso", async () => {
  const create = vi
    .fn<() => Response>()
    .mockImplementationOnce(() =>
      Response.json(
        { code: "TRANSACTION_DUPLICATE_CONFIRMATION_REQUIRED" },
        { status: 409 }
      )
    )
    .mockImplementationOnce(() => new Response(null, { status: 201 }));
  const fetch = stubFormApi((request) =>
    request.method === "POST" &&
    new URL(request.url).pathname === "/transaction"
      ? create()
      : undefined
  );
  const user = userEvent.setup();
  renderTransactionForm();
  await enterExpense(user, "20,35");
  await user.click(screen.getByRole("button", { name: /^Categorias/ }));
  await user.click(await screen.findByRole("button", { name: category.name }));
  await user.click(screen.getByRole("button", { name: /^Subcategorias/ }));
  await user.click(
    await screen.findByRole("button", { name: subCategory.name })
  );
  await user.click(screen.getByRole("button", { name: saveLabel }));

  const confirmation = await screen.findByRole("alertdialog", {
    name: "Possível transação duplicada"
  });
  expect(create).toHaveBeenCalledTimes(1);
  await user.click(
    within(confirmation).getByRole("button", { name: "Criar mesmo assim" })
  );
  await screen.findByRole("heading", { name: "Transações" });

  const writes = fetch.mock.calls
    .map(([request]) => request)
    .filter(({ method }) => method === "POST");
  expect(writes).toHaveLength(2);
  const firstPayload = await writes[0].json();
  expect(firstPayload).toEqual({
    name: expense.name,
    description: "",
    amount: 20.35,
    type: TransactionType.EXPENSE,
    transactionDate: calendarDay.toISOString(),
    originId: origin.id,
    categoriesIds: [category.id],
    subCategoriesIds: [subCategory.id],
    idempotencyKey: expect.stringMatching(/^[\da-f-]{36}$/i)
  });
  expect(await writes[1].json()).toEqual({
    ...firstPayload,
    confirmDuplicate: true
  });
});

function monthlyBalance(expenses: number): BalanceResponse {
  const incomes = 50.5;
  const previous = {
    totalExpenses: 0,
    totalIncomes: 0,
    totalBalance: 0,
    totalTransactions: 0
  };
  return {
    currentMonth: {
      totalExpenses: expenses,
      totalIncomes: incomes,
      totalBalance: incomes - expenses,
      totalTransactions: 2
    },
    lastMonth: previous,
    variation: {
      expenses: { total: expenses, percentage: null },
      incomes: { total: incomes, percentage: null },
      balance: { total: incomes - expenses, percentage: null }
    }
  };
}

test("edita a transação privada e atualiza os totais do dashboard", async () => {
  const update = vi.fn(() => new Response(null, { status: 200 }));
  const fetch = stubFormApi((request) => {
    const { pathname } = new URL(request.url);
    if (pathname === expensePath && request.method === "PUT") return update();
    if (pathname === "/dashboard/balance") {
      return Response.json(
        monthlyBalance(update.mock.calls.length === 0 ? 20.35 : 28.75)
      );
    }
  });
  const user = userEvent.setup();
  renderTransactionForm(`${expensePath}/edit`, true);
  expect(
    await screen.findByRole("heading", { name: /^R\$\s50,50$/ })
  ).toBeDefined();
  expect(screen.getByRole("heading", { name: /^R\$\s20,35$/ })).toBeDefined();
  expect(screen.getByRole("heading", { name: /^R\$\s30,15$/ })).toBeDefined();

  const name = await screen.findByRole<HTMLInputElement>("textbox", {
    name: /^Nome/
  });
  expect(name.value).toBe(expense.name);
  await user.click(screen.getByRole("textbox", { name: /^Valor/ }));
  await user.paste("28,75");
  await user.click(screen.getByRole("button", { name: "Salvar alterações" }));

  await screen.findByRole("heading", { name: "Transações" });
  expect(
    await screen.findByRole("heading", { name: /^R\$\s28,75$/ })
  ).toBeDefined();
  expect(screen.getByRole("heading", { name: /^R\$\s21,75$/ })).toBeDefined();

  const writes = fetch.mock.calls
    .map(([request]) => request)
    .filter(({ method }) => method === "PUT");
  expect(writes).toHaveLength(1);
  expect(new URL(writes[0].url).pathname).toBe(expensePath);
  expect(new URL(writes[0].url).searchParams.get("scope")).toBe(
    InstallmentScope.SINGLE
  );
  expect(await writes[0].json()).toEqual({
    name: expense.name,
    description: expense.description,
    type: expense.type,
    amount: 28.75,
    transactionDate: expense.transactionDate,
    originId: origin.id,
    categoriesIds: [category.id],
    subCategoriesIds: [subCategory.id]
  });
});

test("fecha o cadastro da origem após 201 sem corpo e deixa a escolha da origem em aberto", async () => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
    }
  );
  const scroll = Object.getOwnPropertyDescriptor(
    HTMLElement.prototype,
    "scrollIntoView"
  );
  Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
    configurable: true,
    value: vi.fn()
  });
  onTestFinished(() => {
    if (scroll) {
      Object.defineProperty(HTMLElement.prototype, "scrollIntoView", scroll);
      return;
    }
    Reflect.deleteProperty(HTMLElement.prototype, "scrollIntoView");
  });
  const createdOrigin = { ...origin, id: 10, name: "Conta de teste" };
  const createOrigin = vi.fn(() => new Response(null, { status: 201 }));
  const success = vi.spyOn(toast, "success");
  const fetch = stubFormApi((request) => {
    if (new URL(request.url).pathname !== "/origin") return;
    if (request.method === "POST") return createOrigin();
    if (createOrigin.mock.calls.length > 0)
      return pageResponse([origin, createdOrigin]);
  });
  const user = userEvent.setup();
  renderTransactionForm();
  await user.click(await screen.findByRole("button", { name: "Nova origem" }));
  const dialog = await screen.findByRole("dialog", { name: "Nova origem" });
  await user.type(
    within(dialog).getByRole("textbox", { name: /^Nome/ }),
    createdOrigin.name
  );
  await user.click(
    within(dialog).getByRole("button", { name: /Ícone, Escolher ícone/ })
  );
  const search = await screen.findByRole("combobox", { name: "Buscar ícones" });
  await user.type(search, "Wallet");
  await user.click(await screen.findByRole("option", { name: "Wallet" }));
  await user.click(
    within(dialog).getByRole("button", { name: "Criar origem" })
  );

  await waitFor(() =>
    expect(screen.queryByRole("dialog", { name: "Nova origem" })).toBeNull()
  );
  expect(success).toHaveBeenCalledWith("Origem criada com sucesso");
  const option = await screen.findByRole("button", {
    name: createdOrigin.name
  });
  expect(option.getAttribute("aria-pressed")).toBe("false");
  const writes = fetch.mock.calls
    .map(([request]) => request)
    .filter(({ method }) => method === "POST");
  expect(writes).toHaveLength(1);
  expect(await writes[0].json()).toMatchObject({
    name: createdOrigin.name,
    icon: "Wallet"
  });
});
