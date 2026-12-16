import {
  RelationSummaryRow,
  type RelationOption
} from "./components/RelationSummaryRow/RelationSummaryRow.component";

interface TransactionRelationsSummaryProps {
  ids: number[];
  options: RelationOption[];
  fallback?: RelationOption[];
}

export function TransactionRelationsSummary({
  ids,
  options,
  fallback = []
}: TransactionRelationsSummaryProps) {
  if (!ids.length) return null;
  const selected = getSelectedRelations(ids, options, fallback);
  return <RelationSummaryRow relations={selected} />;
}

function getSelectedRelations(
  relationIds: number[],
  availableRelations: RelationOption[],
  fallbackRelations: RelationOption[]
) {
  const relationsById = new Map(
    [...fallbackRelations, ...availableRelations].map((relation) => [
      relation.id,
      relation
    ])
  );

  return relationIds.flatMap((relationId) => {
    const relation = relationsById.get(relationId);

    return relation ? [relation] : [];
  });
}
