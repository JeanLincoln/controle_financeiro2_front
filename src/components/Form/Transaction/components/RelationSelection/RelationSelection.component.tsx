import { Button } from "@/components/Button/Button.component";
import {
  FormControl,
  FormField,
  FormItem,
  FormMessage
} from "@/components/Form/Form.component";
import type { Transaction } from "@/entities/transaction.entity";

import type { TransactionStepName } from "../../hooks/useTransactionSteps.hook";
import { TransactionRelationsSummary } from "../TransactionRelationsSummary/TransactionRelationsSummary.component";
import { CategoryRelationSelection } from "./components/CategoryRelationSelection/CategoryRelationSelection.component";
import { OriginRelationSelection } from "./components/OriginRelationSelection/OriginRelationSelection.component";
import { SubCategoryRelationSelection } from "./components/SubCategoryRelationSelection/SubCategoryRelationSelection.component";
import {
  RELATION_GROUPS,
  useRelationSelection
} from "./hooks/useRelationSelection.hook";

interface RelationSelectionProps {
  transaction?: Transaction;
  step: TransactionStepName;
}

export function RelationSelection({
  step,
  transaction
}: RelationSelectionProps) {
  const {
    control,
    selectedCategories,
    needsCategory,
    categorySubCategories,
    originSummary,
    categorySummary,
    subCategorySummary,
    originQuery,
    categoryQuery,
    subCategoryQuery,
    relationListElement,
    pagination
  } = useRelationSelection(step, transaction);

  if (step === "details" || step === "paymentMethodId") return null;
  if (needsCategory) {
    return (
      <p className="text-muted-foreground text-sm">
        Selecione uma categoria na etapa anterior para adicionar subcategorias.
      </p>
    );
  }

  return (
    <div
      key={step}
      className="max-h-96 overflow-y-auto px-1 pb-3"
      ref={relationListElement}
    >
      {step === RELATION_GROUPS.ORIGIN && (
        <FormField
          control={control}
          name="originId"
          render={({ field }) => (
            <FormItem className="grid-cols-1">
              <FormControl>
                <div ref={field.ref} tabIndex={-1}>
                  <TransactionRelationsSummary {...originSummary} />
                  <OriginRelationSelection
                    origins={originQuery.origins}
                    isLoading={originQuery.isLoading}
                    isError={originQuery.isError}
                    onRetry={originQuery.refetch}
                  />
                </div>
              </FormControl>
              <FormMessage role="alert" />
            </FormItem>
          )}
        />
      )}
      {step === RELATION_GROUPS.CATEGORIES && (
        <>
          <TransactionRelationsSummary {...categorySummary} />
          <CategoryRelationSelection
            categories={categoryQuery.categories}
            subCategories={categorySubCategories}
            isLoading={categoryQuery.isLoading}
            isError={categoryQuery.isError}
            onRetry={categoryQuery.refetch}
          />
        </>
      )}
      {step === RELATION_GROUPS.SUB_CATEGORIES && (
        <>
          <TransactionRelationsSummary {...subCategorySummary} />
          <SubCategoryRelationSelection
            selectedCategories={selectedCategories}
            subCategories={subCategoryQuery.subCategories}
            isLoading={subCategoryQuery.isLoading}
            isError={subCategoryQuery.isError}
            onRetry={subCategoryQuery.refetch}
          />
        </>
      )}
      {pagination.canLoadMore && (
        <Button
          variant="ghost"
          type="button"
          className="mt-2 w-full"
          ref={pagination.ref}
          onClick={pagination.loadMore}
          disabled={pagination.isLoading}
        >
          {pagination.isLoading ? "Carregando…" : "Carregar mais"}
        </Button>
      )}
    </div>
  );
}
