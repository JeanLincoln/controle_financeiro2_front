import { Link, Navigate } from "react-router";
import { ArrowLeft, CircleAlert, RotateCw } from "lucide-react";

import { Button } from "@/components/Button/Button.component";
import { TransactionForm } from "@/components/Form/Transaction/Transaction.form";
import { LoadingSpinner } from "@/components/LoadingSpinner/LoadingSpinner.component";

import { useTransactionFormScreen } from "./hooks/useTransactionFormScreen.hook";

export function TransactionFormScreen() {
  const {
    id,
    groupId,
    redirectedGroupId,
    remainingCount,
    screen,
    transaction,
    isEditing,
    isLoading,
    transactionUnavailable,
    canRetry,
    returnTo,
    retry,
    handleSuccess
  } = useTransactionFormScreen();
  if (redirectedGroupId != null) {
    return (
      <Navigate
        to={`/transaction/installments/${redirectedGroupId}/edit`}
        replace
      />
    );
  }
  const pageTitle = groupId
    ? "Editar compra parcelada"
    : isEditing
      ? "Editar transação"
      : "Nova transação";

  return (
    <div
      ref={screen}
      className="mx-auto max-w-6xl px-3 py-4 motion-reduce:**:animate-none motion-reduce:**:transition-none sm:p-6 lg:p-8"
    >
      <header className="mb-5 sm:mb-6">
        <Link
          to={returnTo}
          className="text-muted-foreground hover:text-foreground focus-visible:outline-primary inline-flex min-h-9 items-center gap-2 rounded-sm text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          {groupId ? "Detalhes do parcelamento" : "Transações"}
        </Link>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {pageTitle}
        </h1>
      </header>
      {isLoading && (
        <div
          role="status"
          className="bg-card flex min-h-96 items-center justify-center gap-3 rounded-xl border"
        >
          <LoadingSpinner variant="orbit" size="lg" />
          Carregando transação…
        </div>
      )}
      {transactionUnavailable && (
        <div className="bg-card flex flex-col items-center gap-4 rounded-xl border px-4 py-12 text-center">
          <CircleAlert aria-hidden="true" className="text-destructive size-6" />
          <p role="alert">Não foi possível carregar a transação para edição.</p>
          {canRetry && (
            <Button type="button" onClick={retry}>
              <RotateCw aria-hidden="true" />
              Tentar novamente
            </Button>
          )}
        </div>
      )}
      {!isLoading && !transactionUnavailable && (
        <TransactionForm
          key={groupId ?? id ?? "new"}
          remainingCount={remainingCount}
          cancelTo={returnTo}
          transaction={transaction}
          onSuccess={handleSuccess}
        />
      )}
    </div>
  );
}
