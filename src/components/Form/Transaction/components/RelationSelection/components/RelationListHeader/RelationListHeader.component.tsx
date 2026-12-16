import type { Ref } from "react";
import { Plus } from "lucide-react";

import { Button } from "@/components/Button/Button.component";

interface RelationListHeaderProps {
  ref: Ref<HTMLButtonElement>;
  action: string;
  onCreate: () => void;
  description: string;
  disabled?: boolean;
}

export function RelationListHeader({
  ref,
  action,
  onCreate,
  description,
  disabled
}: RelationListHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-1 px-1">
      <p className="text-muted-foreground text-sm">{description}</p>
      <Button
        type="button"
        ref={ref}
        disabled={disabled}
        variant="ghost"
        className="h-10 px-2"
        onClick={onCreate}
      >
        <Plus aria-hidden="true" />
        {action}
      </Button>
    </div>
  );
}
