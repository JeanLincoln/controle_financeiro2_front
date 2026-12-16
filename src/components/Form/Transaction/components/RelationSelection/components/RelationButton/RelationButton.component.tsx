import type { ComponentProps, ReactNode } from "react";
import { ChevronDown } from "lucide-react";

import { cn } from "@/utils/cn.utils";

interface RelationButtonProps extends ComponentProps<"button"> {
  icon: ReactNode;
  title: string;
  isOpen: boolean;
  required?: boolean;
}

export function RelationButton({
  icon,
  title,
  isOpen,
  required,
  children,
  ...props
}: RelationButtonProps) {
  return (
    <button
      type="button"
      aria-expanded={isOpen}
      className="hover:bg-accent flex min-h-14 w-full items-center gap-3 rounded-md px-2 py-3 text-left transition-colors disabled:cursor-not-allowed disabled:hover:bg-transparent"
      {...props}
    >
      {icon}
      <span className="min-w-0 flex-1 space-y-0.5">
        <span className="block text-sm font-medium">
          {title}
          {required && (
            <span className="text-destructive">
              {" "}
              *<span className="sr-only"> obrigatória</span>
            </span>
          )}
        </span>
        {children}
      </span>
      <ChevronDown
        aria-hidden="true"
        className={cn(
          "text-muted-foreground size-4 shrink-0 transition-transform",
          isOpen && "rotate-180"
        )}
      />
    </button>
  );
}
