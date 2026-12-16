import type { ComponentProps } from "react";
import { Check, ChevronDown, Shapes } from "lucide-react";

import { Button } from "@/components/Button/Button.component";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList
} from "@/components/Command/Command.component";
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from "@/components/Popover/Popover.component";
import { cn } from "@/utils/cn.utils";
import { getContrastTextColor } from "@/utils/getContrastTextColor.utils";

import { useIconSelector } from "./hooks/useIconSelector.hook";
import { getIconComponent } from "./utils/iconSelector.utils";

interface IconSelectorProps
  extends Pick<
    ComponentProps<"button">,
    | "id"
    | "aria-invalid"
    | "aria-describedby"
    | "ref"
    | "onBlur"
    | "disabled"
    | "className"
  > {
  value?: string;
  onChange?: (value: string) => void;
  color: string;
}

export function IconSelector({
  value,
  onChange,
  className,
  disabled,
  color,
  ...triggerProps
}: IconSelectorProps) {
  const {
    open,
    setOpen,
    search,
    setSearch,
    filteredIcons,
    SelectedIcon,
    handleSelect
  } = useIconSelector({ value, onChange });
  const contrast = getContrastTextColor(color);
  const iconLabel = value || "Escolher ícone";

  return (
    <Popover modal open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          {...triggerProps}
          aria-label={`Ícone, ${iconLabel}`}
          className={cn("w-full justify-between font-normal", className)}
          disabled={disabled}
        >
          <span className="flex min-w-0 items-center gap-2">
            {SelectedIcon ? (
              <span
                className="grid size-5 shrink-0 place-items-center rounded-sm"
                style={{ backgroundColor: color }}
              >
                <SelectedIcon aria-hidden="true" className={contrast} />
              </span>
            ) : (
              <Shapes aria-hidden="true" className="text-muted-foreground" />
            )}
            <span className="truncate">{iconLabel}</span>
          </span>
          <ChevronDown aria-hidden="true" className="text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        aria-label="Escolher ícone"
        collisionPadding={12}
        className="flex max-h-(--radix-popover-content-available-height) w-[min(24rem,calc(100vw-1.5rem))] flex-col overflow-hidden p-0 motion-reduce:animate-none"
        align="start"
      >
        <Command label="Buscar ícones" shouldFilter={false} className="min-h-0">
          <CommandInput
            aria-label="Buscar ícones"
            placeholder="Buscar ícones…"
            value={search}
            onValueChange={setSearch}
            className="min-w-0"
          />
          <CommandList className="max-h-64 min-h-0 overscroll-y-contain px-1.5 py-1.5">
            <CommandEmpty>Nenhum ícone encontrado.</CommandEmpty>
            {filteredIcons.map((iconName) => {
              const Icon = getIconComponent(iconName);
              if (!Icon) return null;
              const selected = value === iconName;
              return (
                <CommandItem
                  key={iconName}
                  value={iconName}
                  onSelect={() => handleSelect(iconName)}
                  className="min-h-10 gap-3"
                >
                  <span
                    className="grid size-6 shrink-0 place-items-center rounded-sm"
                    style={{ backgroundColor: color }}
                  >
                    <Icon aria-hidden="true" className={contrast} />
                  </span>
                  <span className="min-w-0 flex-1 wrap-anywhere">
                    {iconName}
                  </span>
                  {selected && (
                    <>
                      <Check aria-hidden="true" />
                      <span className="sr-only">Ícone atual</span>
                    </>
                  )}
                </CommandItem>
              );
            })}
          </CommandList>
        </Command>
        {value && (
          <div className="shrink-0 border-t p-1.5">
            <Button
              type="button"
              variant="ghost"
              className="h-9 w-full justify-start"
              onClick={() => handleSelect("")}
            >
              Remover ícone
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
