import * as React from "react";
import { toast } from "sonner";

import { Input } from "@/components/Input/Input.component";
import { cn } from "@/utils/cn.utils";
import {
  formatToBRLInput,
  parsePastedBRLInput
} from "@/utils/parseBRLCurrency.utils";

export interface CurrencyInputProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    "onChange" | "value"
  > {
  value?: number;
  onChange?: (value: number) => void;
}

const CurrencyInput = React.forwardRef<HTMLInputElement, CurrencyInputProps>(
  ({ className, value, onChange, ...props }, ref) => {
    const displayValue = formatToBRLInput(value ?? 0);

    function handlePaste(event: React.ClipboardEvent<HTMLInputElement>) {
      event.preventDefault();
      const amount = parsePastedBRLInput(event.clipboardData.getData("text"));
      if (amount === null) {
        toast.error("Valor não alterado. Cole um valor no formato 1.234,56.");
        return;
      }
      onChange?.(amount);
    }

    return (
      <Input
        ref={ref}
        type="text"
        inputMode="numeric"
        value={displayValue}
        onChange={(event) => {
          const digits = event.target.value.replace(/\D/g, "");
          const amount = Number(digits) / 100;
          if (Number.isFinite(amount)) onChange?.(amount);
        }}
        onPaste={handlePaste}
        onFocus={(event) => event.target.select()}
        className={cn("text-left tabular-nums", className)}
        {...props}
      />
    );
  }
);

CurrencyInput.displayName = "CurrencyInput";

export { CurrencyInput };
