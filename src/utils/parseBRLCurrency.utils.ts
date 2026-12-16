export const parseBRLCurrency = (value: string): number => {
  // Remove R$, spaces, and dots (thousand separators)
  // Replace comma with dot for decimal
  const numericValue = value
    .replace(/R\$/g, "")
    .replace(/\s/g, "")
    .replace(/\./g, "")
    .replace(",", ".");

  return parseFloat(numericValue) || 0;
};

export const formatToBRLInput = (value: number | string): string => {
  const numValue = typeof value === "string" ? parseFloat(value) : value;

  if (isNaN(numValue)) {
    return "R$ 0,00";
  }

  return numValue.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
};

const formattedAmount = /^(?:R\$\s*)?(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d{1,2})?$/;

export function parsePastedBRLInput(value: string): number | null {
  const text = value.trim();
  if (!formattedAmount.test(text)) return null;
  const amount = /^\d+$/.test(text)
    ? Number(text) / 100
    : parseBRLCurrency(text);
  return Number.isFinite(amount) ? amount : null;
}
