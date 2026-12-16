import { Link } from "react-router";
import { LoaderCircle, Save } from "lucide-react";

import { Button } from "@/components/Button/Button.component";
import { Card } from "@/components/Card/Card.component";
import { Form } from "@/components/Form/Form.component";
import type { Transaction } from "@/entities/transaction.entity";

import { DuplicateTransactionConfirmation } from "./components/DuplicateTransactionConfirmation/DuplicateTransactionConfirmation.component";
import { InstallmentEditConfirmation } from "./components/InstallmentEditConfirmation/InstallmentEditConfirmation.component";
import { RelationSelection } from "./components/RelationSelection/RelationSelection.component";
import { TransactionDetails } from "./components/TransactionDetails/TransactionDetails.component";
import { useTransactionForm } from "./hooks/useTransactionForm.hook";

interface TransactionFormProps {
  transaction?: Transaction;
  onSuccess: () => void;
}

export function TransactionForm({
  transaction,
  onSuccess
}: TransactionFormProps) {
  const {
    form,
    isLoading,
    onSubmit,
    duplicateConfirmation,
    pendingUpdate,
    cancelUpdate,
    saveButton,
    restoreSaveFocus,
    confirmUpdate,
    changeAmount,
    changeDate
  } = useTransactionForm({
    transaction,
    onSuccess
  });
  const submitLabel = transaction ? "Salvar alterações" : "Salvar transação";
  return (
    <Form {...form}>
      <form
        noValidate
        onSubmit={form.handleSubmit(onSubmit)}
        className="**:focus-visible:outline-primary **:focus-visible:outline-2 **:focus-visible:outline-offset-2"
      >
        <Card className="gap-0 py-0 shadow-none">
          <fieldset
            disabled={isLoading}
            className="grid min-w-0 grid-cols-1 divide-y lg:grid-cols-[1.1fr_1fr] lg:divide-x lg:divide-y-0"
          >
            <TransactionDetails transaction={transaction} />
            <RelationSelection transaction={transaction} />
          </fieldset>
          <footer className="flex flex-col-reverse items-stretch gap-2 border-t p-4 sm:flex-row sm:items-center sm:justify-end sm:px-6 sm:py-5 lg:px-7">
            {isLoading ? (
              <Button type="button" variant="ghost" disabled className="h-11">
                Cancelar
              </Button>
            ) : (
              <Button asChild variant="ghost" className="h-11">
                <Link to="/transaction">Cancelar</Link>
              </Button>
            )}
            <Button
              ref={saveButton}
              type="submit"
              aria-busy={isLoading}
              aria-live="polite"
              size="lg"
              className="h-11 min-w-44"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <LoaderCircle
                    className="motion-safe:animate-spin"
                    aria-hidden="true"
                  />{" "}
                  Salvando…
                </>
              ) : (
                <>
                  <Save aria-hidden="true" />
                  {submitLabel}
                </>
              )}
            </Button>
          </footer>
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
      {transaction && pendingUpdate && (
        <InstallmentEditConfirmation
          transaction={transaction}
          pending={pendingUpdate}
          onCloseAutoFocus={restoreSaveFocus}
          onCancel={cancelUpdate}
          onConfirm={confirmUpdate}
          isLoading={isLoading}
          changeAmount={changeAmount}
          changeDate={changeDate}
        />
      )}
    </Form>
  );
}
