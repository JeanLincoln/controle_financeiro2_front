import { z } from "zod";

import { isValidIcon } from "@/components/IconSelector/utils/iconSelector.utils";

export const MAX_PAYMENT_METHOD_NAME_LENGTH = 100;
const MAX_PAYMENT_METHOD_ICON_LENGTH = 255;

export const PaymentMethodFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Informe o nome do método de pagamento.")
    .max(
      MAX_PAYMENT_METHOD_NAME_LENGTH,
      `Use até ${MAX_PAYMENT_METHOD_NAME_LENGTH} caracteres no nome.`
    ),
  color: z.string().regex(/^#[0-9a-f]{6}$/i, "Selecione uma cor válida."),
  icon: z
    .string()
    .min(1, "Selecione um ícone.")
    .max(MAX_PAYMENT_METHOD_ICON_LENGTH)
    .refine(isValidIcon, "Selecione um ícone da lista.")
});

export type PaymentMethodFormValues = z.infer<typeof PaymentMethodFormSchema>;
