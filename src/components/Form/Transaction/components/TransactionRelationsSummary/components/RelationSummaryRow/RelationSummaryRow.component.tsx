export interface RelationOption {
  id: number;
  name: string;
  color: string;
  icon: string;
}

interface RelationSummaryRowProps {
  relations: RelationOption[];
}

export function RelationSummaryRow({ relations }: RelationSummaryRowProps) {
  if (!relations.length) return null;
  return (
    <span className="text-muted-foreground block text-left text-sm font-normal wrap-anywhere">
      {relations.map(({ name }) => name).join(", ")}
    </span>
  );
}
