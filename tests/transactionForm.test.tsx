// @vitest-environment jsdom

import { MemoryRouter, Route, Routes } from "react-router";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import {
  afterEach,
  beforeEach,
  expect,
  onTestFinished,
  test,
  vi
} from "vitest";

import {
  InstallmentScope,
  TransactionType
} from "@/entities/transaction.entity";
import { Balance } from "@/screens/Home/components/Balance/Balance.component";
import { TransactionFormScreen } from "@/screens/TransactionForm/TransactionForm.screen";
import type { BalanceResponse } from "@/store/services/dashboard/dashboardService.types";

import {
  archivedMethod,
  category,
  categoryListResponse,
  categoryNode,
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

beforeEach(() => {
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
      if (pathname === "/payment-methods")
        return Promise.resolve(pageResponse([paymentMethod, creditCard]));
      if (pathname === "/origin")
        return Promise.resolve(pageResponse([origin]));
      if (pathname === "/categories")
        return Promise.resolve(categoryListResponse());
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

async function advance(user: ReturnType<typeof userEvent.setup>) {
  await user.click(await screen.findByRole("button", { name: "Avançar" }));
}

async function selectPaymentMethod(
  user: ReturnType<typeof userEvent.setup>,
  name: string
) {
  await user.click(await screen.findByRole("button", { name }));
}

async function finishRelationships(user: ReturnType<typeof userEvent.setup>) {
  await advance(user);
  await advance(user);
  await advance(user);
}

async function enterExpense(
  user: ReturnType<typeof userEvent.setup>,
  amount: string
) {
  await user.type(screen.getByRole("textbox", { name: /^Nome/ }), expense.name);
  await user.click(screen.getByRole("textbox", { name: /^Valor/ }));
  await user.paste(amount);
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

  await advance(user);
  await screen.findByText("Informe o nome da transação.");
  await screen.findByText("Informe pelo menos R$ 0,01");
  expect(save).not.toHaveBeenCalled();

  await enterExpense(user, "0,01");
  await user.click(
    screen.getByRole("checkbox", { name: "Parcelar transação" })
  );
  await advance(user);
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

  await advance(user);
  await advance(user);
  await screen.findByText("Selecione um método de pagamento.");
  await selectPaymentMethod(user, paymentMethod.name);
  await user.click(screen.getByRole("button", { name: "Voltar" }));
  expect(
    screen.getByRole<HTMLInputElement>("textbox", { name: /^Nome/ }).value
  ).toBe(expense.name);
  await advance(user);
  expect(
    screen
      .getByRole("button", { name: paymentMethod.name })
      .getAttribute("aria-pressed")
  ).toBe("true");
  await advance(user);
  await advance(user);
  await screen.findByText("Selecione uma origem para a transação.");
  await user.click(await screen.findByRole("button", { name: origin.name }));
  await advance(user);
  await advance(user);
  await screen.findByText(
    "Selecione uma categoria na etapa anterior para adicionar subcategorias."
  );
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
    paymentMethodId: paymentMethod.id,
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
  const ancestor = { ...categoryNode, id: 7, name: "Despesas da casa" };
  const archived = {
    ...categoryNode,
    id: 8,
    name: "Categoria arquivada",
    isArchived: true
  };
  const fetch = stubFormApi((request) => {
    const { pathname } = new URL(request.url);
    if (request.method === "POST" && pathname === "/transaction")
      return create();
    if (request.method === "GET" && pathname === "/categories") {
      return categoryListResponse(
        [{ ...categoryNode, parentId: ancestor.id }, archived],
        [ancestor]
      );
    }
  });
  const user = userEvent.setup();
  renderTransactionForm();
  await enterExpense(user, "20,35");
  await advance(user);
  await selectPaymentMethod(user, paymentMethod.name);
  await advance(user);
  await user.click(await screen.findByRole("button", { name: origin.name }));
  await advance(user);
  await user.click(await screen.findByRole("button", { name: category.name }));
  expect(screen.queryByRole("button", { name: ancestor.name })).toBeNull();
  expect(screen.queryByRole("button", { name: archived.name })).toBeNull();
  await advance(user);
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
    paymentMethodId: paymentMethod.id,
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
    if (pathname === expensePath && request.method === "GET") {
      return Response.json({
        ...expense,
        paymentMethodId: archivedMethod.id,
        paymentMethod: archivedMethod
      });
    }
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
  await advance(user);
  expect(
    await screen.findByRole("button", { name: /Manter atual.*Boleto antigo/ })
  ).toBeDefined();
  await finishRelationships(user);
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

test.each([
  [
    "mantém os métodos das parcelas quando o atual está arquivado",
    archivedMethod,
    "keep"
  ],
  [
    "mantém os métodos das parcelas ao voltar à seleção ativa original",
    paymentMethod,
    "restore"
  ],
  ["aplica o novo método às parcelas selecionadas", archivedMethod, "replace"]
] as const)("%s", async (_, originalMethod, selection) => {
  const replaceMethod = selection === "replace";
  const groupId = 11;
  const installmentGroup = {
    id: groupId,
    firstTransactionDate: "2025-01-31",
    originalTotalAmount: 40.7,
    installmentsCount: 2
  };
  const installment = {
    ...expense,
    installmentGroupId: groupId,
    installmentGroup,
    installmentNumber: 1,
    paymentMethodId: originalMethod.id,
    paymentMethod: originalMethod
  };
  const secondInstallment = {
    ...installment,
    id: installment.id + 1,
    installmentNumber: 2,
    paymentMethodId: creditCard.id,
    paymentMethod: creditCard
  };
  const fetch = stubFormApi((request) => {
    const { pathname } = new URL(request.url);
    if (pathname === expensePath && request.method === "GET") {
      return Response.json(installment);
    }
    if (pathname === "/payment-methods" && selection === "restore") {
      return pageResponse([creditCard]);
    }
    if (pathname === `/transaction/installments/${groupId}`) {
      return Response.json({
        group: installmentGroup,
        currentTotalAmount: 40.7,
        remainingCount: 2,
        pagination: { hasNext: false },
        data: [installment, secondInstallment]
      });
    }
    if (pathname === expensePath && request.method === "PUT") {
      return new Response(null, { status: 200 });
    }
  });
  const user = userEvent.setup();
  renderTransactionForm(`${expensePath}/edit`);

  const scope = await screen.findByRole("combobox", {
    name: "Aplicar alterações a"
  });
  scope.focus();
  await user.keyboard("{Enter}");
  (
    await screen.findByRole("option", { name: "Todas as parcelas existentes" })
  ).focus();
  await user.keyboard("{Enter}");
  await advance(user);
  await screen.findByRole("heading", { name: "Método de pagamento" });
  const keepCurrent = screen.queryByRole("button", { name: /^Manter atual/ });
  if (originalMethod.isActive) {
    expect(keepCurrent).toBeNull();
    const originalOption = await screen.findByRole("button", {
      name: originalMethod.name
    });
    expect(originalOption.getAttribute("aria-pressed")).toBe("true");
  } else {
    expect(keepCurrent?.getAttribute("aria-pressed")).toBe("true");
  }
  if (selection !== "keep") await selectPaymentMethod(user, creditCard.name);
  if (selection === "restore") {
    await selectPaymentMethod(user, originalMethod.name);
    const originalOption = screen.getByRole("button", {
      name: originalMethod.name
    });
    expect(originalOption.getAttribute("aria-pressed")).toBe("true");
  }
  await finishRelationships(user);
  await user.click(screen.getByRole("button", { name: "Salvar alterações" }));
  const confirmation = await screen.findByRole("alertdialog", {
    name: "Revisar edição de parcelas"
  });
  expect(
    await within(confirmation).findByText(
      replaceMethod ? "Aplicar o método escolhido" : "Métodos mantidos"
    )
  ).toBeDefined();
  await user.click(
    within(confirmation).getByRole("button", { name: "Confirmar edição" })
  );
  await screen.findByRole("heading", { name: "Transações" });

  const writes = fetch.mock.calls
    .map(([request]) => request)
    .filter(({ method }) => method === "PUT");
  expect(writes).toHaveLength(1);
  expect(new URL(writes[0].url).searchParams.get("scope")).toBe(
    InstallmentScope.ALL
  );
  const payload: unknown = await writes[0].json();
  if (!replaceMethod) {
    expect(payload).not.toHaveProperty("paymentMethodId");
    return;
  }
  expect(payload).toMatchObject({ paymentMethodId: creditCard.id });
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
  await enterExpense(user, "10,00");
  await advance(user);
  await selectPaymentMethod(user, paymentMethod.name);
  await advance(user);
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
