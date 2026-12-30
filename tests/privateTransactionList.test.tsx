// @vitest-environment jsdom

import { MemoryRouter } from "react-router";
import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import { afterEach, expect, test, vi } from "vitest";

import TransactionScreen from "@/screens/Transaction/Transaction.screen";

import {
  account,
  archivedMethod,
  categoryListResponse,
  categoryNode,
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

const filterTimeout = { timeout: 4000 };

function stubListApi(
  listResponse: (query: URLSearchParams) => Response,
  categoriesResponse: (query: URLSearchParams) => Response = () =>
    categoryListResponse()
) {
  const list = vi.fn(listResponse);
  vi.stubGlobal("fetch", (request: Request) => {
    const { pathname, searchParams } = new URL(request.url);
    switch (pathname) {
      case "/transaction":
        expect(request.credentials).toBe("include");
        return Promise.resolve(list(searchParams));
      case "/origin/options":
        return Promise.resolve(pageResponse([origin]));
      case "/categories":
        return Promise.resolve(categoriesResponse(searchParams));
      case "/sub-categories/options":
        return Promise.resolve(pageResponse([subCategory]));
      default:
        throw new Error(`Requisição inesperada: ${request.url}`);
    }
  });
  return list;
}

function renderTransactionList() {
  return renderPrivateFinance(
    <MemoryRouter initialEntries={["/transaction"]}>
      <TransactionScreen />
    </MemoryRouter>
  );
}

test("pagina a lista privada e volta à primeira página ao filtrar pelo nome", async () => {
  const secondPageExpense = {
    ...expense,
    id: 18,
    name: "Compra de fevereiro",
    paymentMethod: archivedMethod,
    paymentMethodId: archivedMethod.id
  };
  const list = stubListApi((query) => {
    if (query.get("name")) return pageResponse([]);
    const page = Number(query.get("page"));
    const data = page === 2 ? [secondPageExpense] : [expense];
    return pageResponse(data, {
      page,
      totalPages: 2,
      lastPage: 2,
      total: 13,
      from: page === 2 ? 13 : 1,
      to: page === 2 ? 13 : 12,
      hasNext: page === 1,
      hasPrevious: page === 2
    });
  });
  const user = userEvent.setup();
  renderTransactionList();

  expect(
    await screen.findByText(expense.name, {}, filterTimeout)
  ).toBeDefined();
  await user.click(screen.getByRole("link", { name: "Go to next page" }));
  expect(
    await screen.findByText(secondPageExpense.name, {}, filterTimeout)
  ).toBeDefined();
  expect(screen.getByText(`${archivedMethod.name} (arquivado)`)).toBeDefined();
  expect(list.mock.lastCall?.[0].get("page")).toBe("2");

  const filterText = "Sem correspondência";
  await user.type(screen.getByRole("textbox", { name: "Nome" }), filterText);
  await screen.findByRole(
    "heading",
    { name: "Nenhuma transação encontrada" },
    filterTimeout
  );
  const query = list.mock.lastCall?.[0];
  expect(Object.fromEntries(query ?? [])).toEqual({
    name: filterText,
    page: "1",
    limit: "12",
    sortBy: "createdAt",
    sortOrder: "DESC"
  });
  expect(screen.queryByText(secondPageExpense.name)).toBeNull();
});

test("pagina o filtro pelo catálogo e permite selecionar uma categoria arquivada", async () => {
  const ancestor = { ...categoryNode, id: 21, name: "Despesas da casa" };
  const archivedCategory = {
    ...categoryNode,
    id: 22,
    name: "Categoria arquivada",
    parentId: ancestor.id,
    isArchived: true
  };
  const categories = vi.fn((query: URLSearchParams) =>
    query.get("page") === "2"
      ? categoryListResponse([archivedCategory], [ancestor], {
          page: 2,
          lastPage: 2,
          total: 2,
          totalPages: 2,
          hasPrevious: true
        })
      : categoryListResponse([categoryNode], [], {
          lastPage: 2,
          total: 2,
          totalPages: 2,
          hasNext: true
        })
  );
  const list = stubListApi(() => pageResponse([expense]), categories);
  let loadNextPage: (() => void) | undefined;
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      readonly observe: () => void;

      constructor(
        onIntersect: (entries: { isIntersecting: boolean }[]) => void
      ) {
        this.observe = () => {
          loadNextPage = () => onIntersect([{ isIntersecting: true }]);
        };
      }

      disconnect() {}
    }
  );
  const user = userEvent.setup();
  renderTransactionList();

  await user.click(
    await screen.findByRole("button", { name: "Filtre por categorias..." })
  );
  expect(screen.getByRole("button", { name: categoryNode.name })).toBeDefined();
  expect(loadNextPage).toBeDefined();
  await act(async () => loadNextPage?.());

  const option = await screen.findByRole("button", {
    name: archivedCategory.name
  });
  expect(categories.mock.lastCall?.[0].get("page")).toBe("2");
  expect(screen.queryByRole("button", { name: ancestor.name })).toBeNull();
  await user.click(option);
  await waitFor(() => {
    expect(list.mock.lastCall?.[0].getAll("categoriesIds")).toEqual([
      String(archivedCategory.id)
    ]);
  }, filterTimeout);
});

test.each([403, 500])(
  "mostra aviso e estado vazio quando a listagem inicial falha com %i, mantendo a sessão",
  async (status) => {
    stubListApi(() =>
      Response.json({ message: "Consulta indisponível" }, { status })
    );
    const errorToast = vi.spyOn(toast, "error");
    const store = renderTransactionList();
    await screen.findByRole(
      "heading",
      { name: "Nenhuma transação" },
      filterTimeout
    );
    expect(errorToast).toHaveBeenCalledWith(
      "Houve um erro ao buscar as transações, tente novamente mais tarde!"
    );
    expect(store.getState().auth.user?.id).toBe(account.id);
  }
);
