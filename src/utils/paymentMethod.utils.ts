import type { PaymentMethod } from "@/entities/paymentMethod.entity";

export function formatPaymentMethodName(method?: PaymentMethod): string {
  if (!method) return "Método indisponível";
  if (method.isActive) return method.name;
  return `${method.name} (arquivado)`;
}
