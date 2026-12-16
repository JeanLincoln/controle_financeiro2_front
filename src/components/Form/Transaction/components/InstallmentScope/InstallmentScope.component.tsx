import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/Select/ShadcnSelect/Select.component";
import { InstallmentScope } from "@/entities/transaction.entity";

interface InstallmentScopeSelectProps {
  value: InstallmentScope;
  onChange: (value: InstallmentScope) => void;
  disabled?: boolean;
  triggerId?: string;
}

export function InstallmentScopeSelect({
  value,
  onChange,
  triggerId,
  disabled = false
}: InstallmentScopeSelectProps) {
  return (
    <Select value={value} onValueChange={onChange} disabled={disabled}>
      <SelectTrigger
        id={triggerId}
        aria-label={triggerId ? undefined : "Parcelas afetadas"}
        className={
          triggerId
            ? "border-muted-foreground/80 dark:border-muted-foreground/80 w-full data-[size=default]:h-11"
            : "w-full"
        }
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={InstallmentScope.SINGLE}>
          Somente esta parcela
        </SelectItem>
        <SelectItem value={InstallmentScope.THIS_AND_FOLLOWING}>
          Esta e as seguintes
        </SelectItem>
        <SelectItem value={InstallmentScope.ALL}>
          Todas as parcelas existentes
        </SelectItem>
      </SelectContent>
    </Select>
  );
}
