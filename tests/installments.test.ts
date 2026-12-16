import { expect, test } from "vitest";

import { handleInitialRangeDate } from "@/screens/Home/components/BalanceChart/utils/handleInitialDate.utils";
import {
  calendarDateString,
  hasCentPrecision,
  installmentPreview,
  selectInstallments
} from "@/utils/installments.utils";

test("splits cents and keeps the original month day", () => {
  expect(installmentPreview(100, 3, "2028-01-31")).toEqual([
    { number: 1, amount: 33.34, date: "2028-01-31" },
    { number: 2, amount: 33.33, date: "2028-02-29" },
    { number: 3, amount: 33.33, date: "2028-03-31" }
  ]);
  const counts = Array.from({ length: 119 }, (_, index) => index + 2);
  for (const count of counts) {
    const cents = installmentPreview(9876.53, count, "2026-12-31").reduce(
      (sum, row) => sum + Math.round(row.amount * 100),
      0
    );
    expect(cents, `${count} parcelas`).toBe(987653);
  }
});
test("rejects invalid or zero-valued schedules", () => {
  for (const [total, count, date] of [
    [0.02, 3, "2026-01-01"],
    [100, 121, "2026-01-01"],
    [100, 2.5, "2026-01-01"],
    [100, 3, "2026-02-29"],
    [NaN, 3, "2026-01-01"],
    [1.234, 3, "2026-01-01"],
    [120, 120, "9998-01-01"]
  ] as const) {
    expect(installmentPreview(total, count, date)).toEqual([]);
  }
});
test("serializes the selected local calendar day without shifting it", () => {
  expect(calendarDateString(new Date(2026, 0, 31))).toBe("2026-01-31");
});
test("scope uses original installment numbers even with missing rows or changed dates", () => {
  const rows = [
    { id: 20, installmentNumber: 1 },
    { id: 2, installmentNumber: 3 },
    { id: 15, installmentNumber: 4 }
  ];
  expect(selectInstallments(rows, rows[1], "SINGLE")).toEqual([rows[1]]);
  expect(selectInstallments(rows, rows[1], "THIS_AND_FOLLOWING")).toEqual([
    rows[1],
    rows[2]
  ]);
  expect(selectInstallments(rows, rows[1], "ALL")).toEqual(rows);
});

test("the preview uses the same cent precision accepted by the API", () => {
  expect(hasCentPrecision(0.01)).toBe(true);
  expect(hasCentPrecision(99_999_999.99)).toBe(true);
  expect(hasCentPrecision(10.00000001)).toBe(false);
  expect(installmentPreview(10.00000001, 2, "2026-01-01")).toEqual([]);
});

test("supports an installment whose calendar day is in 9999", () => {
  expect(installmentPreview(2, 2, "9999-01-31")).toEqual([
    { number: 1, amount: 1, date: "9999-01-31" },
    { number: 2, amount: 1, date: "9999-02-28" }
  ]);
});

test("the initial graph range uses UTC months during a local month boundary", () => {
  const { from, to } = handleInitialRangeDate(new Date("2026-01-01T00:30:00Z"));
  expect(calendarDateString(from)).toBe("2025-10-01");
  expect(calendarDateString(to)).toBe("2026-01-31");
});
