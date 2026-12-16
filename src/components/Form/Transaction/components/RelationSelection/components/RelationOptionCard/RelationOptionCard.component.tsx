import { useState } from "react";
import { Check, EllipsisVertical, Pencil, Trash } from "lucide-react";

import { Button } from "@/components/Button/Button.component";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/DropdownMenu/DropdownMenu.component";
import { getIconComponent } from "@/components/IconSelector/utils/iconSelector.utils";
import { cn } from "@/utils/cn.utils";
import { getContrastTextColor } from "@/utils/getContrastTextColor.utils";

type RelationOption = {
  id: number;
  name: string;
  description: string;
  color: string;
  icon: string;
};

type RelationOptionCardProps = {
  option: RelationOption;
  isSelected: boolean;
  onSelect: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

type HandleMenuItemsSelectParams = {
  event: Event;
  action: () => void;
};

export function RelationOptionCard({
  option,
  isSelected,
  onSelect,
  onEdit,
  onDelete
}: RelationOptionCardProps) {
  const Icon = getIconComponent(option.icon);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleMenuItemSelect = ({
    event,
    action
  }: HandleMenuItemsSelectParams) => {
    event.preventDefault();
    setIsMenuOpen(false);
    action();
  };

  return (
    <div
      className={cn(
        "hover:bg-accent flex min-w-0 items-center gap-1 rounded-md border border-transparent pr-1 transition-colors",
        isSelected && "border-primary/60 bg-primary/5"
      )}
    >
      <button
        type="button"
        aria-pressed={isSelected}
        onClick={onSelect}
        className="flex min-h-14 min-w-0 flex-1 items-center gap-3 rounded-md p-2 text-left"
      >
        <span
          className="flex size-9 shrink-0 items-center justify-center rounded-md"
          style={{ backgroundColor: option.color }}
        >
          {Icon && (
            <Icon
              aria-hidden="true"
              className={cn(
                "size-5 fill-none",
                getContrastTextColor(option.color)
              )}
            />
          )}
        </span>
        <span className="min-w-0 flex-1 text-sm wrap-anywhere">
          <span className="block font-medium">{option.name}</span>
          {option.description && (
            <span className="text-foreground/75 line-clamp-2 text-xs">
              {option.description}
            </span>
          )}
        </span>
        <span
          aria-hidden="true"
          className={cn(
            "border-muted-foreground flex size-5 shrink-0 items-center justify-center rounded-full border",
            isSelected && "bg-primary border-primary text-primary-foreground"
          )}
        >
          {isSelected && <Check className="size-3.5" />}
        </span>
      </button>
      <DropdownMenu open={isMenuOpen} onOpenChange={setIsMenuOpen}>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Mais ações para ${option.name}`}
            className="size-10 shrink-0"
          >
            <EllipsisVertical className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="relative z-20">
          <DropdownMenuItem
            onSelect={(event) => {
              handleMenuItemSelect({ event, action: onEdit });
            }}
          >
            <Pencil className="h-4 w-4" />
            Editar
          </DropdownMenuItem>

          <DropdownMenuItem
            variant="destructive"
            onSelect={(event) => {
              handleMenuItemSelect({ event, action: onDelete });
            }}
          >
            <Trash className="h-4 w-4" />
            Excluir
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
