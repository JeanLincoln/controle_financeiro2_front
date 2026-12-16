import { useId, useState, type ComponentProps } from "react";
import { Check, ChevronDown } from "lucide-react";

import { Button } from "@/components/Button/Button.component";
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from "@/components/Popover/Popover.component";
import { cn } from "@/utils/cn.utils";
import { getContrastTextColor } from "@/utils/getContrastTextColor.utils";

import { PRESET_COLORS } from "./constants/colorPicker.constants";

interface ColorPickerProps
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
  value: string;
  onChange: (value: string) => void;
}

export function ColorPicker({
  value,
  onChange,
  className,
  disabled,
  ...triggerProps
}: ColorPickerProps) {
  const [open, setOpen] = useState(false);
  const customColorId = useId();

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          aria-label={`Cor selecionada, ${value.toUpperCase()}`}
          className={cn("w-full justify-between font-normal", className)}
          disabled={disabled}
          {...triggerProps}
        >
          <span className="flex min-w-0 items-center gap-2">
            <span
              aria-hidden="true"
              className="border-muted-foreground/80 size-5 shrink-0 rounded-sm border"
              style={{ backgroundColor: value }}
            />
            <span className="font-mono">{value.toUpperCase()}</span>
          </span>
          <ChevronDown aria-hidden="true" className="text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        aria-label="Escolher cor"
        align="start"
        className="max-h-(--radix-popover-content-available-height) w-[min(18rem,calc(100vw-2rem))] space-y-3 overflow-y-auto motion-reduce:animate-none"
      >
        <p className="text-sm font-semibold">Cores disponíveis</p>
        <div className="grid grid-cols-6 gap-2">
          {PRESET_COLORS.map((color) => {
            const selected = value.toLowerCase() === color;
            return (
              <button
                key={color}
                type="button"
                aria-label={color.toUpperCase()}
                aria-pressed={selected}
                className={cn(
                  "border-muted-foreground/80 focus-visible:outline-primary grid aspect-square min-h-6 place-items-center rounded-md border focus-visible:outline-2 focus-visible:outline-offset-2",
                  selected &&
                    "ring-primary ring-offset-popover ring-2 ring-offset-2"
                )}
                style={{ backgroundColor: color }}
                onClick={() => {
                  onChange(color);
                  setOpen(false);
                }}
              >
                {selected && (
                  <Check
                    aria-hidden="true"
                    className={cn("size-4", getContrastTextColor(color))}
                  />
                )}
              </button>
            );
          })}
        </div>
        <div className="flex items-center justify-between gap-3 border-t pt-3">
          <label htmlFor={customColorId} className="text-sm font-medium">
            Cor personalizada
          </label>
          <input
            id={customColorId}
            type="color"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            className="border-muted-foreground/80 h-9 w-12 shrink-0 cursor-pointer rounded border"
          />
        </div>
      </PopoverContent>
    </Popover>
  );
}
