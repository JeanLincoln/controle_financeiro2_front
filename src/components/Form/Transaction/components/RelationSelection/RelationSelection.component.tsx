import { Building2, FolderTree, Tags } from "lucide-react";

import { Button } from "@/components/Button/Button.component";
import {
  FormControl,
  FormField,
  FormItem,
  FormMessage
} from "@/components/Form/Form.component";
import type { Transaction } from "@/entities/transaction.entity";

import { TransactionRelationsSummary } from "../TransactionRelationsSummary/TransactionRelationsSummary.component";
import { CategoryRelationSelection } from "./components/CategoryRelationSelection/CategoryRelationSelection.component";
import { OriginRelationSelection } from "./components/OriginRelationSelection/OriginRelationSelection.component";
import { RelationButton } from "./components/RelationButton/RelationButton.component";
import { SubCategoryRelationSelection } from "./components/SubCategoryRelationSelection/SubCategoryRelationSelection.component";
import {
  RELATION_GROUPS,
  useRelationSelection
} from "./hooks/useRelationSelection.hook";

interface RelationSelectionProps {
  transaction?: Transaction;
}

export function RelationSelection({ transaction }: RelationSelectionProps) {
  const {
    control,
    selectedCategories,
    originId,
    categoriesIds,
    subCategoriesIds,
    originQuery,
    categoryQuery,
    subCategoryQuery,
    relationListElement,
    setFetchRef,
    activeQuery,
    openRelationGroup,
    toggleRelationGroup,
    canSelectSubCategories
  } = useRelationSelection(transaction?.categories);
  const { origins } = originQuery;
  const { categories } = categoryQuery;
  const { subCategories } = subCategoryQuery;
  const showOrigins = openRelationGroup === RELATION_GROUPS.ORIGIN;
  const showCategories = openRelationGroup === RELATION_GROUPS.CATEGORIES;
  const showSubCategories =
    openRelationGroup === RELATION_GROUPS.SUB_CATEGORIES;
  const listClassName = "max-h-80 overflow-y-auto px-1 pb-3";
  const nextPage = activeQuery.hasNextPage && !activeQuery.isError && (
    <Button
      variant="ghost"
      type="button"
      className="mt-2 w-full"
      ref={setFetchRef}
      onClick={() => void activeQuery.fetchNextPage()}
      disabled={activeQuery.isFetchingNextPage}
    >
      {activeQuery.isFetchingNextPage ? "Carregando…" : "Carregar mais"}
    </Button>
  );
  return (
    <section
      aria-labelledby="transaction-organization"
      className="min-w-0 p-4 sm:p-6 lg:p-7"
    >
      <h2
        id="transaction-organization"
        className="mb-2 text-lg font-semibold tracking-tight"
      >
        Organização
      </h2>
      <div className="divide-y">
        <div>
          <FormField
            control={control}
            name="originId"
            render={({ field }) => (
              <FormItem className="grid-cols-1 gap-1">
                <FormControl>
                  <RelationButton
                    ref={field.ref}
                    title="Origem"
                    required
                    icon={<Building2 className="size-5" aria-hidden="true" />}
                    isOpen={showOrigins}
                    onClick={() => toggleRelationGroup(RELATION_GROUPS.ORIGIN)}
                  >
                    <TransactionRelationsSummary
                      ids={originId ? [originId] : []}
                      options={origins}
                      fallback={transaction?.origin ? [transaction.origin] : []}
                    />
                  </RelationButton>
                </FormControl>
                <FormMessage role="alert" className="px-2 pb-2" />
              </FormItem>
            )}
          />
          {showOrigins && (
            <div className={listClassName} ref={relationListElement}>
              <OriginRelationSelection
                origins={origins}
                isLoading={originQuery.isLoading}
                isError={originQuery.isError}
                onRetry={originQuery.refetch}
              />
              {nextPage}
            </div>
          )}
        </div>
        <div>
          <RelationButton
            icon={<Tags className="size-5" aria-hidden="true" />}
            title="Categorias"
            isOpen={showCategories}
            onClick={() => toggleRelationGroup(RELATION_GROUPS.CATEGORIES)}
          >
            <TransactionRelationsSummary
              ids={categoriesIds}
              options={categories}
              fallback={transaction?.categories}
            />
          </RelationButton>
          {showCategories && (
            <div className={listClassName} ref={relationListElement}>
              <CategoryRelationSelection
                categories={categories}
                subCategories={[
                  ...subCategories,
                  ...(transaction?.subCategories ?? [])
                ]}
                isLoading={categoryQuery.isLoading}
                isError={categoryQuery.isError}
                onRetry={categoryQuery.refetch}
              />
              {nextPage}
            </div>
          )}
        </div>
        <div>
          <RelationButton
            icon={<FolderTree className="size-5" aria-hidden="true" />}
            title="Subcategorias"
            isOpen={showSubCategories}
            disabled={!canSelectSubCategories}
            onClick={() => toggleRelationGroup(RELATION_GROUPS.SUB_CATEGORIES)}
          >
            {canSelectSubCategories ? (
              <TransactionRelationsSummary
                ids={subCategoriesIds}
                options={subCategories}
                fallback={transaction?.subCategories}
              />
            ) : (
              <span className="text-muted-foreground block text-sm">
                Selecione uma categoria primeiro.
              </span>
            )}
          </RelationButton>
          {showSubCategories && (
            <div className={listClassName} ref={relationListElement}>
              <SubCategoryRelationSelection
                selectedCategories={selectedCategories}
                subCategories={subCategories}
                isLoading={subCategoryQuery.isLoading}
                isError={subCategoryQuery.isError}
                onRetry={subCategoryQuery.refetch}
              />
              {nextPage}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
