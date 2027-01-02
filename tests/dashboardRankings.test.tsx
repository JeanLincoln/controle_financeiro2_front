// @vitest-environment jsdom

import type { PropsWithChildren } from "react";
import { MemoryRouter } from "react-router";
import { screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";

import { RankingCardsSwiper } from "@/screens/Home/components/RankingCardsSwiper/RankingCardsSwiper.component";

import {
  cleanUpPrivateFinance,
  renderPrivateFinance
} from "./privateFinance.fixture";

vi.hoisted(() => {
  vi.stubEnv("VITE_API_URL", "https://api.example.test");
});

vi.mock("swiper/react", () => {
  const SlideLayout = ({ children }: PropsWithChildren) => (
    <div>{children}</div>
  );
  return { Swiper: SlideLayout, SwiperSlide: SlideLayout };
});

afterEach(cleanUpPrivateFinance);

test("exibe o ranking unificado e deixa de consultar o ranking de subcategorias", async () => {
  const fetch = vi.fn(async (request: Request) => {
    const { pathname } = new URL(request.url);
    if (pathname === "/dashboard/category-ranking") {
      return Response.json([
        {
          id: 1,
          name: "Moradia",
          type: "EXPENSE",
          amount: "24.70",
          ranking: "1"
        }
      ]);
    }
    return Response.json([]);
  });
  vi.stubGlobal("fetch", fetch);

  renderPrivateFinance(
    <MemoryRouter
      initialEntries={[
        "/?categoryRankingType=EXPENSE&subCategoryRankingType=INCOME"
      ]}
    >
      <RankingCardsSwiper />
    </MemoryRouter>
  );

  const row = await screen.findByRole("row", {
    name: /Moradia Despesa R\$\s24,70/
  });
  expect(row).toBeDefined();
  expect(screen.queryByText("Subcategorias")).toBeNull();
  const requests = fetch.mock.calls.map(([request]) => new URL(request.url));
  expect(requests.map(({ pathname }) => pathname).sort()).toEqual([
    "/dashboard/category-ranking",
    "/dashboard/origin-ranking",
    "/dashboard/transaction-ranking"
  ]);
  expect(
    requests
      .find(({ pathname }) => pathname === "/dashboard/category-ranking")
      ?.searchParams.get("type")
  ).toBe("EXPENSE");
});
