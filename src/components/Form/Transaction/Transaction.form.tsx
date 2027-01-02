import { Link } from "react-router";
import { ArrowLeft, ArrowRight, LoaderCircle, Save } from "lucide-react";

import { Button } from "@/components/Button/Button.component";
import { Card } from "@/components/Card/Card.component";
import { Form } from "@/components/Form/Form.component";
import type { Transaction } from "@/entities/transaction.entity";

import { DuplicateTransactionConfirmation } from "./components/DuplicateTransactionConfirmation/DuplicateTransactionConfirmation.component";
import { InstallmentEditConfirmation } from "./components/InstallmentEditConfirmation/InstallmentEditConfirmation.component";
import { PaymentMethodField } from "./components/PaymentMethodField/PaymentMethodField.component";
import { RelationSelection } from "./components/RelationSelection/RelationSelection.component";
import { TransactionDetails } from "./components/TransactionDetails/TransactionDetails.component";
import { TransactionStepNavigation } from "./components/TransactionStepNavigation/TransactionStepNavigation.component";
import { useTransactionForm } from "./hooks/useTransactionForm.hook";

interface TransactionFormProps {
  transaction?: Transaction;
  remainingCount?: number;
  cancelTo?: string;
  onSuccess: () => void;
}

export function TransactionForm({
  transaction,
  remainingCount,
  cancelTo = "/transaction",
  onSuccess
}: TransactionFormProps) {
  const {
    form,
    isLoading,
    steps: {
      step,
      stepIndex,
      isLastStep,
      heading,
      goBack,
      goBackTo,
      handleSubmit
    },
    duplicateConfirmation,
    pendingUpdate,
    cancelUpdate,
    saveButton,
    restoreSaveFocus,
    confirmUpdate
  } = useTransactionForm({ transaction, onSuccess });
  const submitLabel = transaction ? "Salvar alterações" : "Salvar transação";

  return (
    <Form {...form}>
      <form
        noValidate
        onSubmit={handleSubmit}
        className="**:focus-visible:outline-primary **:focus-visible:outline-2 **:focus-visible:outline-offset-2"
      >
        <Card className="grid gap-0 overflow-hidden py-0 shadow-none md:grid-cols-[13rem_minmax(0,1fr)] lg:grid-cols-[15rem_minmax(0,1fr)]">
          <TransactionStepNavigation
            stepIndex={stepIndex}
            isLoading={isLoading}
            onBack={goBackTo}
          />
          <div className="flex min-w-0 flex-col md:min-h-110">
            <fieldset
              disabled={isLoading}
              className="min-w-0 flex-1 p-4 sm:p-6 lg:p-7"
            >
              <h2
                ref={heading}
                tabIndex={-1}
                className="mb-4 text-lg font-semibold tracking-tight"
              >
                {step.title}
              </h2>
              {step.name === "details" && (
                <TransactionDetails transaction={transaction} />
              )}
              {step.name === "paymentMethodId" && (
                <PaymentMethodField transaction={transaction} />
              )}
              <RelationSelection step={step.name} transaction={transaction} />
            </fieldset>
            <footer className="grid gap-2 border-t p-4 sm:flex sm:flex-wrap sm:items-center sm:justify-end sm:px-6 sm:py-5 lg:px-7">
              {isLoading ? (
                <Button type="button" variant="ghost" disabled className="h-11">
                  Cancelar
                </Button>
              ) : (
                <Button asChild variant="ghost" className="h-11">
                  <Link to={cancelTo}>Cancelar</Link>
                </Button>
              )}
              {stepIndex > 0 && (
                <Button
                  type="button"
                  variant="outline"
                  className="h-11"
                  disabled={isLoading}
                  onClick={goBack}
                >
                  <ArrowLeft aria-hidden="true" />
                  Voltar
                </Button>
              )}
              {isLastStep ? (
                <Button
                  ref={saveButton}
                  type="submit"
                  size="lg"
                  className="h-11 min-w-44"
                  disabled={isLoading}
                  aria-busy={isLoading}
                  aria-live="polite"
                >
                  {isLoading ? (
                    <>
                      <LoaderCircle
                        className="motion-safe:animate-spin"
                        aria-hidden="true"
                      />
                      Salvando…
                    </>
                  ) : (
                    <>
                      <Save aria-hidden="true" />
                      {submitLabel}
                    </>
                  )}
                </Button>
              ) : (
                <Button type="submit" size="lg" className="h-11 min-w-44">
                  Avançar
                  <ArrowRight aria-hidden="true" />
                </Button>
              )}
            </footer>
          </div>
        </Card>
      </form>
      {duplicateConfirmation && (
        <DuplicateTransactionConfirmation
          isLoading={isLoading}
          onCancel={duplicateConfirmation.cancel}
          onConfirm={duplicateConfirmation.confirm}
          onCloseAutoFocus={restoreSaveFocus}
        />
      )}
      {transaction && pendingUpdate && remainingCount !== undefined && (
        <InstallmentEditConfirmation
          transaction={transaction}
          remainingCount={remainingCount}
          pending={pendingUpdate}
          onCloseAutoFocus={restoreSaveFocus}
          onCancel={cancelUpdate}
          onConfirm={confirmUpdate}
          isLoading={isLoading}
        />
      )}
    </Form>
  );
}
