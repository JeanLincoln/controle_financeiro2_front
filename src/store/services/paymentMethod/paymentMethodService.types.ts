import type { PaymentMethod } from "@/entities/paymentMethod.entity";

import type { PaginationResponse } from "../services.types";

export interface PaymentMethodFilters {
  includeArchived: boolean;
}

export type PaymentMethodListResponse = PaginationResponse & {
  data: PaymentMethod[];
};

export type PaymentMethodWriteFields = Pick<
  PaymentMethod,
  "name" | "color" | "icon"
>;

export type UpdatePaymentMethodParams = PaymentMethodWriteFields &
  Pick<PaymentMethod, "id">;
