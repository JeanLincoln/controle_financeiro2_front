import type { FormEvent } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import type { PaymentMethod } from "@/entities/paymentMethod.entity";
import { usePaymentMethodCreate } from "@/store/requests/paymentMethod/usePaymentMethodCreate.request";
import { usePaymentMethodUpdate } from "@/store/requests/paymentMethod/usePaymentMethodUpdate.request";

import {
  PaymentMethodFormSchema,
  type PaymentMethodFormValues
} from "../PaymentMethodForm.schema";

interface UsePaymentMethodFormProps {
  method?: PaymentMethod;
  onClose: () => void;
  onSuccess: (created?: PaymentMethod) => void;
}

function isNameConflict(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "status" in error &&
    error.status === 409
  );
}

export function usePaymentMethodForm({
  method,
  onClose,
  onSuccess
}: UsePaymentMethodFormProps) {
  const { handleCreatePaymentMethod, isLoading: isCreating } =
    usePaymentMethodCreate();
  const { handleUpdatePaymentMethod, isLoading: isUpdating } =
    usePaymentMethodUpdate();
  const form = useForm({
    resolver: zodResolver(PaymentMethodFormSchema),
    defaultValues: {
      name: method?.name ?? "",
      color: method?.color ?? "#6b7280",
      icon: method?.icon ?? ""
    }
  });
  const color = useWatch({ control: form.control, name: "color" });
  const formError = form.formState.errors.root?.message;
  const isSaving = isCreating || isUpdating || form.formState.isSubmitting;

  async function save(data: PaymentMethodFormValues) {
    const result = method
      ? await handleUpdatePaymentMethod({ id: method.id, ...data })
      : await handleCreatePaymentMethod(data);
    if (!result) return;

    if (!("error" in result)) {
      onSuccess(result.created);
      return;
    }
    if (isNameConflict(result.error)) {
      form.setError(
        "name",
        { message: "Já existe um método ativo com esse nome." },
        { shouldFocus: true }
      );
      return;
    }
    const message =
      "Não foi possível salvar o método de pagamento. Tente novamente.";
    form.setError("root", { message });
    toast.error(message);
  }

  function handleOpenChange(open: boolean) {
    if (open || isSaving) return;
    onClose();
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.stopPropagation();
    void form.handleSubmit(save)(event);
  }

  return { form, color, formError, isSaving, handleOpenChange, onSubmit };
}
