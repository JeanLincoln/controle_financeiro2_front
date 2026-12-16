import { expect, test } from "vitest";

import { parsePastedBRLInput } from "@/utils/parseBRLCurrency.utils";

test("aplica a máscara de centavos também a dígitos colados", () => {
  expect(parsePastedBRLInput("100")).toBe(1);
  expect(parsePastedBRLInput("01")).toBe(0.01);
  expect(parsePastedBRLInput("0")).toBe(0);
});

test("preserva reais e centavos de valores formatados", () => {
  expect(parsePastedBRLInput("R$ 100")).toBe(100);
  expect(parsePastedBRLInput(" R$\u00a01.234,56 ")).toBe(1234.56);
  expect(parsePastedBRLInput("99.999.999,99")).toBe(99999999.99);
  expect(parsePastedBRLInput("12,5")).toBe(12.5);
});

test("recusa colagens inválidas sem converter erros em zero", () => {
  for (const value of ["", "12.34", "1,234", "-1,00", "abc", "1".repeat(400)]) {
    expect(parsePastedBRLInput(value)).toBeNull();
  }
});
