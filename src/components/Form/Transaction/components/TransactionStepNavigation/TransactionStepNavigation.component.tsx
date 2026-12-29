import { Check } from "lucide-react";

import { cn } from "@/utils/cn.utils";

import { TRANSACTION_STEPS } from "../../hooks/useTransactionSteps.hook";

interface TransactionStepNavigationProps {
  stepIndex: number;
  isLoading: boolean;
  onBack: (index: number) => void;
}

export function TransactionStepNavigation({
  stepIndex,
  isLoading,
  onBack
}: TransactionStepNavigationProps) {
  return (
    <nav
      aria-label="Etapas da transação"
      className="bg-muted/45 border-b p-4 sm:p-5 md:border-r md:border-b-0"
    >
      <p
        className="text-muted-foreground mb-4 text-sm font-medium"
        aria-live="polite"
      >
        Etapa {stepIndex + 1} de {TRANSACTION_STEPS.length}
      </p>
      <ol className="grid grid-cols-5 gap-1 md:grid-cols-1 md:gap-3">
        {TRANSACTION_STEPS.map(({ name, title }, index) => {
          const isCurrent = index === stepIndex;
          const isComplete = index < stepIndex;
          return (
            <li
              key={name}
              aria-current={isCurrent ? "step" : undefined}
              className="relative md:not-last:before:absolute md:not-last:before:top-6 md:not-last:before:left-[1.375rem] md:not-last:before:h-full md:not-last:before:border-l"
            >
              <button
                type="button"
                onClick={() => onBack(index)}
                disabled={!isComplete || isLoading}
                className={cn(
                  "relative flex min-h-11 w-full items-center justify-center gap-2 rounded-md px-1 text-left text-sm font-medium md:justify-start md:px-2",
                  isCurrent && "bg-background ring-border ring-1",
                  isComplete && "enabled:hover:bg-accent",
                  !isCurrent && !isComplete && "text-muted-foreground"
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "bg-card flex size-7 shrink-0 items-center justify-center rounded-full border text-xs",
                    isCurrent &&
                      "bg-primary border-primary text-primary-foreground",
                    isComplete && "bg-primary/10 text-primary border-primary/30"
                  )}
                >
                  {isComplete ? <Check className="size-4" /> : index + 1}
                </span>
                <span className="sr-only md:not-sr-only">{title}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
