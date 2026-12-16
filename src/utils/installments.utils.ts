export const MAX_INSTALLMENTS = 120;
export const MAX_TRANSACTION_AMOUNT = 99_999_999.99;

export function hasCentPrecision(amount: number): boolean {
  return /^-?\d+(?:\.\d{1,2})?$/.test(amount.toString());
}

export function calendarDateString(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function installmentPreview(
  total: number,
  count: number,
  firstDate: string
) {
  const validTotal =
    Number.isFinite(total) &&
    total <= MAX_TRANSACTION_AMOUNT &&
    hasCentPrecision(total);
  if (!validTotal) return [];

  const validCount =
    Number.isInteger(count) && count >= 2 && count <= MAX_INSTALLMENTS;
  if (!validCount) return [];

  const totalInCents = Math.round(total * 100);
  if (totalInCents < count) return [];

  const date = new Date(`${firstDate}T00:00:00.000Z`);
  if (!Number.isFinite(date.getTime())) return [];

  const firstYear = date.getUTCFullYear();
  const isSupportedYear = firstYear >= 1900 && firstYear <= 9999;
  const isExactCalendarDate = date.toISOString().slice(0, 10) === firstDate;
  if (!isSupportedYear || !isExactCalendarDate) return [];

  const amountPerInstallmentInCents = Math.floor(totalInCents / count);
  const remainingCents = totalInCents % count;

  const rows = Array.from({ length: count }, (_, index) => {
    const target = new Date(
      Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + index, 1)
    );
    const lastDay = new Date(
      Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)
    ).getUTCDate();
    target.setUTCDate(Math.min(date.getUTCDate(), lastDay));
    return {
      number: index + 1,
      amount:
        (amountPerInstallmentInCents + (index < remainingCents ? 1 : 0)) / 100,
      date: target.toISOString().slice(0, 10)
    };
  });
  return rows.some((row) => !/^\d{4}-\d{2}-\d{2}$/.test(row.date)) ? [] : rows;
}

export function selectInstallments<
  T extends { id: number; installmentNumber?: number | null }
>(
  rows: T[],
  transaction: T,
  scope: "SINGLE" | "THIS_AND_FOLLOWING" | "ALL"
): T[] {
  const firstSelectedNumber = transaction.installmentNumber ?? 0;
  return rows.filter((row) => {
    if (scope === "ALL") return true;
    if (scope === "SINGLE") return row.id === transaction.id;
    return (row.installmentNumber ?? 0) >= firstSelectedNumber;
  });
}

export const formatInstallmentAmount = (amount: number) =>
  amount.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
export const formatInstallmentDate = (date: string) =>
  date.slice(0, 10).split("-").reverse().join("/");
