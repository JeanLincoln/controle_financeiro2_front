import { z } from "zod";

import {
  InstallmentScope,
  TransactionType,
  type Transaction
} from "@/entities/transaction.entity";
import {
  calendarDateString,
  formatInstallmentAmount,
  hasCentPrecision,
  installmentPreview,
  MAX_INSTALLMENTS,
  MAX_TRANSACTION_AMOUNT
} from "@/utils/installments.utils";

export const MAX_NAME_LENGTH = 50;
export const MAX_DESCRIPTION_LENGTH = 100;
export const MIN_INSTALLMENTS = 2;
export const UNCHANGED_PAYMENT_METHOD = 0;
const MAX_PAYMENT_METHOD_ID = 2_147_483_647;
const paymentMethodMessage = "Selecione um método de pagamento.";
const countMessage = `Informe de ${MIN_INSTALLMENTS} a ${MAX_INSTALLMENTS} parcelas.`;

export const TransactionFormSchema = z
  .object({
    isInstallment: z.boolean(),
    installmentsCount: z
      .number({ error: countMessage })
      .int(countMessage)
      .min(MIN_INSTALLMENTS, countMessage)
      .max(MAX_INSTALLMENTS, countMessage),
    scope: z.enum(InstallmentScope),
    name: z
      .string()
      .min(1, "Informe o nome da transação.")
      .max(MAX_NAME_LENGTH, `Use até ${MAX_NAME_LENGTH} caracteres no nome.`),
    description: z
      .string()
      .max(
        MAX_DESCRIPTION_LENGTH,
        `Use até ${MAX_DESCRIPTION_LENGTH} caracteres na descrição.`
      ),
    type: z.enum(TransactionType, {
      error: "O tipo de transação é obrigatório"
    }),
    amount: z
      .number()
      .min(0.01, "Informe pelo menos R$ 0,01")
      .max(
        MAX_TRANSACTION_AMOUNT,
        `Informe até ${formatInstallmentAmount(MAX_TRANSACTION_AMOUNT)}.`
      )
      .refine(hasCentPrecision, "Use até duas casas decimais"),
    transactionDate: z.date({ error: "A data da transação é obrigatória" }),
    categoriesIds: z.array(z.number()),
    subCategoriesIds: z.array(z.number()),
    paymentMethodId: z
      .number(paymentMethodMessage)
      .int(paymentMethodMessage)
      .min(UNCHANGED_PAYMENT_METHOD, paymentMethodMessage)
      .max(MAX_PAYMENT_METHOD_ID, paymentMethodMessage),
    originId: z
      .number("Selecione uma origem para a transação.")
      .min(1, "Selecione uma origem para a transação.")
  })
  .superRefine((data, context) => {
    if (!data.isInstallment) return;

    const validCount =
      data.installmentsCount >= MIN_INSTALLMENTS &&
      data.installmentsCount <= MAX_INSTALLMENTS;
    const amountWithinLimits =
      data.amount >= 0.01 && data.amount <= MAX_TRANSACTION_AMOUNT;
    if (!validCount || !amountWithinLimits) return;

    const preview = installmentPreview(
      data.amount,
      data.installmentsCount,
      calendarDateString(data.transactionDate)
    );
    if (preview.length > 0) return;

    context.addIssue({
      code: "custom",
      path: ["installmentsCount"],
      message:
        "Cada parcela deve valer pelo menos R$ 0,01 e ter data entre 1900 e 9999."
    });
  });

export const CreateTransactionFormSchema = TransactionFormSchema.refine(
  ({ paymentMethodId }) => paymentMethodId !== UNCHANGED_PAYMENT_METHOD,
  { path: ["paymentMethodId"], message: paymentMethodMessage }
);

export type TransactionFormSchemaType = z.infer<typeof TransactionFormSchema>;

function formTransactionDate(transaction?: Transaction): Date {
  if (!transaction?.transactionDate) return new Date();

  const instant = new Date(transaction.transactionDate);
  if (
    transaction.installmentGroupId == null ||
    !Number.isFinite(instant.getTime())
  )
    return instant;

  const day = instant.toISOString().slice(0, 10);
  return new Date(`${day}T00:00:00`);
}

export const transactionFormDefaultValues = (
  data?: Transaction
): TransactionFormSchemaType => ({
  isInstallment: false,
  installmentsCount: MIN_INSTALLMENTS,
  scope: InstallmentScope.SINGLE,
  name: data?.name ?? "",
  description: data?.description ?? "",
  type: data?.type ?? TransactionType.EXPENSE,
  amount: data?.amount ?? 0,
  transactionDate: formTransactionDate(data),
  categoriesIds: data?.categories.map((category) => category.id) ?? [],
  subCategoriesIds:
    data?.subCategories.map((subCategory) => subCategory.id) ?? [],
  originId: data?.origin.id || 0,
  paymentMethodId: UNCHANGED_PAYMENT_METHOD
});
