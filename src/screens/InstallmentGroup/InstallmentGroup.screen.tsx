import { Link, useParams } from "react-router";

import { Button } from "@/components/Button/Button.component";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle
} from "@/components/Card/Card.component";
import {
  formatInstallmentAmount,
  formatInstallmentDate
} from "@/utils/installments.utils";
import { formatPaymentMethodName } from "@/utils/paymentMethod.utils";

import { useInstallmentGroupScreen } from "./hooks/useInstallmentGroupScreen.hook";

export function InstallmentGroupScreen() {
  const { groupId } = useParams();
  return <InstallmentGroupContent key={groupId} groupId={Number(groupId)} />;
}
function InstallmentGroupContent({ groupId }: { groupId: number }) {
  const {
    page,
    result,
    isFetching,
    isUnavailable,
    canRetry,
    hasPrevious,
    hasNext,
    previousPage,
    nextPage,
    retry,
    cameFromEdit,
    hasInternalSource,
    goBack
  } = useInstallmentGroupScreen(groupId);
  return (
    <section className="container mx-auto max-w-5xl min-w-0 space-y-6 px-4 py-6">
      {hasInternalSource ? (
        <Button
          type="button"
          variant="link"
          className="px-0 underline"
          onClick={goBack}
        >
          {cameFromEdit ? "Voltar à edição" : "Voltar para transações"}
        </Button>
      ) : (
        <Link className="text-primary underline" to="/transaction">
          Voltar para transações
        </Link>
      )}
      <h1 className="text-2xl font-bold break-words sm:text-3xl">
        Detalhes do parcelamento
      </h1>
      {isFetching && <p role="status">Carregando parcelas…</p>}
      {isUnavailable && (
        <div>
          <p>Parcelamento indisponível ou removido.</p>
          <Button type="button" onClick={retry} disabled={!canRetry}>
            Tentar novamente
          </Button>
        </div>
      )}
      {result && (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Resumo</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-3">
              <p>
                Total original
                <br />
                <strong>
                  {formatInstallmentAmount(result.group.originalTotalAmount)}
                </strong>
              </p>
              <p>
                Total atual
                <br />
                <strong>
                  {formatInstallmentAmount(result.currentTotalAmount)}
                </strong>
              </p>
              <p>
                Parcelas existentes
                <br />
                <strong>
                  {result.remainingCount} de {result.group.installmentsCount}
                </strong>
              </p>
            </CardContent>
          </Card>
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full text-sm">
              <caption className="p-3 text-left">
                As datas representam os lançamentos; não indicam pagamento.
              </caption>
              <thead>
                <tr>
                  <th className="p-3 text-left">Parcela</th>
                  <th className="p-3 text-left">Nome</th>
                  <th className="p-3 text-left">Data</th>
                  <th className="p-3 text-left">Método</th>
                  <th className="p-3 text-right">Valor</th>
                  <th className="p-3">Ações</th>
                </tr>
              </thead>
              <tbody>
                {result.data.map((row) => (
                  <tr key={row.id} className="border-t">
                    <td className="p-3">
                      {row.installmentNumber}/{result.group.installmentsCount}
                    </td>
                    <td className="p-3">{row.name}</td>
                    <td className="p-3 whitespace-nowrap">
                      {formatInstallmentDate(String(row.transactionDate))}
                    </td>
                    <td className="p-3">
                      {formatPaymentMethodName(row.paymentMethod)}
                    </td>
                    <td className="p-3 text-right whitespace-nowrap">
                      {formatInstallmentAmount(row.amount)}
                    </td>
                    <td className="p-3">
                      <Link
                        className="text-primary underline"
                        aria-label={`Editar parcela ${row.installmentNumber}`}
                        to={`/transaction/${row.id}/edit`}
                      >
                        Editar
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Button
              type="button"
              variant="outline"
              disabled={!hasPrevious}
              onClick={previousPage}
            >
              Anterior
            </Button>
            <span>
              Página {page} de {result.pagination.totalPages}
            </span>
            <Button
              type="button"
              variant="outline"
              disabled={!hasNext}
              onClick={nextPage}
            >
              Próxima
            </Button>
          </div>
        </>
      )}
    </section>
  );
}
