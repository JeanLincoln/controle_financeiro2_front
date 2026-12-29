import { useEffect, useRef, useState, type FormEvent } from "react";
import type {
  FieldErrors,
  SubmitHandler,
  UseFormReturn
} from "react-hook-form";

import type { TransactionFormSchemaType } from "../TransactionForm.schema";

export const TRANSACTION_STEPS = [
  {
    name: "details",
    title: "Dados da transação",
    fields: [
      "type",
      "name",
      "amount",
      "transactionDate",
      "description",
      "isInstallment",
      "installmentsCount",
      "scope"
    ]
  },
  {
    name: "paymentMethodId",
    title: "Método de pagamento",
    fields: ["paymentMethodId"]
  },
  { name: "originId", title: "Origem", fields: ["originId"] },
  { name: "categoriesIds", title: "Categorias", fields: ["categoriesIds"] },
  {
    name: "subCategoriesIds",
    title: "Subcategorias",
    fields: ["subCategoriesIds"]
  }
] as const satisfies readonly {
  name: string;
  title: string;
  fields: readonly (keyof TransactionFormSchemaType)[];
}[];

export type TransactionStepName = (typeof TRANSACTION_STEPS)[number]["name"];

interface UseTransactionStepsOptions {
  form: UseFormReturn<TransactionFormSchemaType>;
  isLoading: boolean;
  onSubmit: SubmitHandler<TransactionFormSchemaType>;
}

export function useTransactionSteps({
  form,
  isLoading,
  onSubmit
}: UseTransactionStepsOptions) {
  const [stepIndex, setStepIndex] = useState(0);
  const step = TRANSACTION_STEPS[stepIndex];
  const isLastStep = stepIndex === TRANSACTION_STEPS.length - 1;
  const heading = useRef<HTMLHeadingElement>(null);
  const previousStep = useRef(stepIndex);

  useEffect(() => {
    if (previousStep.current === stepIndex) return;
    previousStep.current = stepIndex;
    heading.current?.focus();
  }, [stepIndex]);

  async function advance() {
    const valid = await form.trigger(step.fields, { shouldFocus: true });
    if (valid) setStepIndex(stepIndex + 1);
  }

  function goBackTo(index: number) {
    if (index >= 0 && index < stepIndex) setStepIndex(index);
  }

  function goBack() {
    goBackTo(stepIndex - 1);
  }

  function showInvalidStep(errors: FieldErrors<TransactionFormSchemaType>) {
    const firstInvalidStep = TRANSACTION_STEPS.findIndex(({ fields }) =>
      fields.some((field) => errors[field])
    );
    if (firstInvalidStep >= 0) setStepIndex(firstInvalidStep);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    if (event.target !== event.currentTarget) return;
    event.preventDefault();
    if (isLoading) return;
    if (!isLastStep) {
      void advance();
      return;
    }
    void form.handleSubmit(onSubmit, showInvalidStep)(event);
  }

  return {
    step,
    stepIndex,
    isLastStep,
    heading,
    goBack,
    goBackTo,
    handleSubmit
  };
}
