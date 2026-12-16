// @vitest-environment jsdom

import { useState } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Toaster } from "sonner";
import { afterEach, expect, test } from "vitest";

import { CurrencyInput } from "@/components/Input/CurrencyInput.component";

afterEach(cleanup);

function CurrencyField() {
  const [amount, setAmount] = useState(12.34);

  return (
    <CurrencyInput aria-label="Valor" value={amount} onChange={setAmount} />
  );
}

test("exibe o valor formatado após colar um valor válido", async () => {
  const user = userEvent.setup();
  render(<CurrencyField />);
  const input = screen.getByRole("textbox", { name: "Valor" });

  await user.click(input);
  await user.paste("R$ 1.234,56");

  expect(input).toHaveProperty("value", "R$\u00a01.234,56");
});

test("preserva o valor e orienta o usuário após uma colagem inválida", async () => {
  const user = userEvent.setup();
  render(
    <>
      <CurrencyField />
      <Toaster />
    </>
  );
  const input = screen.getByRole("textbox", { name: "Valor" });

  await user.click(input);
  await user.paste("valor inválido");

  expect(input).toHaveProperty("value", "R$\u00a012,34");
  expect(
    await screen.findByText(
      "Valor não alterado. Cole um valor no formato 1.234,56."
    )
  ).toBeDefined();
});
