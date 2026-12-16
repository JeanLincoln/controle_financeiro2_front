import { useFormContext, useWatch } from "react-hook-form";
import { Link } from "react-router";
import { ptBR } from "date-fns/locale";
import { Check, TrendingDown, TrendingUp } from "lucide-react";

import { DateOfBirthPicker } from "@/components/DatesPicker/DateOfBirthPicker/DateOfBirthPicker.component";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from "@/components/Form/Form.component";
import { CurrencyInput } from "@/components/Input/CurrencyInput.component";
import { Input } from "@/components/Input/Input.component";
import { Textarea } from "@/components/Textarea/Textarea.component";
import {
  InstallmentScope,
  TransactionType,
  type Transaction
} from "@/entities/transaction.entity";
import { cn } from "@/utils/cn.utils";

import {
  MAX_DESCRIPTION_LENGTH,
  MAX_NAME_LENGTH,
  type TransactionFormSchemaType
} from "../../TransactionForm.schema";
import { InstallmentFields } from "../InstallmentFields/InstallmentFields.component";
import { InstallmentScopeSelect } from "../InstallmentScope/InstallmentScope.component";

const DATE_RANGE_YEARS = 20;
const transactionTypes = [
  {
    value: TransactionType.EXPENSE,
    label: "Despesa",
    icon: TrendingDown,
    selected:
      "border-red-700 bg-red-50 text-red-800 dark:border-red-400 dark:bg-red-400/10 dark:text-red-300"
  },
  {
    value: TransactionType.INCOME,
    label: "Receita",
    icon: TrendingUp,
    selected:
      "border-green-700 bg-green-50 text-green-800 dark:border-green-400 dark:bg-green-400/10 dark:text-green-300"
  }
];

interface TransactionDetailsProps {
  transaction?: Transaction;
}

export function TransactionDetails({ transaction }: TransactionDetailsProps) {
  const { control } = useFormContext<TransactionFormSchemaType>();
  const [isInstallment, scope] = useWatch({
    control,
    name: ["isInstallment", "scope"]
  });
  const editingInstallment = Boolean(transaction?.installmentGroupId);
  const editingMultiple =
    editingInstallment && scope !== InstallmentScope.SINGLE;
  const defaultDateLabel = isInstallment
    ? "Data da primeira parcela"
    : "Data da transação";
  const dateLabel = editingMultiple
    ? "Primeira data da sequência"
    : defaultDateLabel;
  const defaultAmountLabel = isInstallment ? "Valor total" : "Valor";
  const amountLabel = editingInstallment
    ? "Valor por parcela"
    : defaultAmountLabel;

  return (
    <section
      aria-labelledby="transaction-details"
      className="@container min-w-0 space-y-5 p-4 sm:p-6 lg:p-7"
    >
      <h2
        id="transaction-details"
        className="text-lg font-semibold tracking-tight"
      >
        Dados da transação
      </h2>
      {transaction?.installmentGroupId && (
        <div className="space-y-3 border-b pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="font-medium">
              Parcela {transaction.installmentNumber}
              {transaction.installmentGroup &&
                ` de ${transaction.installmentGroup.installmentsCount}`}
            </span>
            <Link
              className="rounded-sm underline underline-offset-4 focus-visible:outline-2"
              to={`/transaction/installments/${transaction.installmentGroupId}`}
              state={{ installmentGroupSource: "transaction-edit" }}
            >
              Ver parcelamento completo
            </Link>
          </div>
          <FormField
            control={control}
            name="scope"
            render={({ field }) => (
              <FormItem className="grid-cols-1">
                <FormLabel htmlFor="transaction-scope">
                  Aplicar alterações a
                </FormLabel>
                <InstallmentScopeSelect
                  value={field.value}
                  onChange={field.onChange}
                  triggerId="transaction-scope"
                />
                <FormMessage role="alert" />
              </FormItem>
            )}
          />
          {editingMultiple && (
            <p role="status" className="text-muted-foreground text-sm">
              Valores e datas serão mantidos se você não os alterar. O novo
              valor vale para cada parcela e a nova data inicia a sequência
              selecionada.
            </p>
          )}
        </div>
      )}
      <FormField
        control={control}
        name="type"
        render={({ field }) => (
          <FormItem>
            <fieldset className="min-w-0">
              <legend className="mb-2 text-sm font-medium">
                Tipo de transação
              </legend>
              <div className="grid grid-cols-2 gap-2">
                {transactionTypes.map(
                  ({ value, label, icon: Icon, selected }) => (
                    <label
                      key={value}
                      className={cn(
                        "border-muted-foreground/80 has-focus-visible:outline-primary flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-md border text-sm font-medium transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2",
                        field.value === value ? selected : "hover:bg-accent"
                      )}
                    >
                      <input
                        type="radio"
                        className="sr-only"
                        {...field}
                        value={value}
                        checked={field.value === value}
                        required
                      />
                      <Icon className="size-4" aria-hidden="true" />
                      {label}
                      {field.value === value && (
                        <Check className="size-4" aria-hidden="true" />
                      )}
                    </label>
                  )
                )}
              </div>
              <FormMessage role="alert" />
            </fieldset>
          </FormItem>
        )}
      />
      <FormField
        control={control}
        name="name"
        render={({ field }) => (
          <FormItem className="grid-cols-1">
            <FormLabel required>Nome</FormLabel>
            <FormControl>
              <Input
                required
                className="border-muted-foreground/80 h-11"
                placeholder="Ex.: Supermercado"
                maxLength={MAX_NAME_LENGTH}
                {...field}
              />
            </FormControl>
            <FormMessage role="alert" />
          </FormItem>
        )}
      />
      <div className="grid grid-cols-1 items-start gap-5 @sm:grid-cols-2 @sm:gap-4">
        <FormField
          control={control}
          name="amount"
          rules={{ deps: isInstallment ? "installmentsCount" : undefined }}
          render={({ field }) => (
            <FormItem className="grid-cols-1">
              <FormLabel required>{amountLabel}</FormLabel>
              <FormControl>
                <CurrencyInput
                  required
                  className="border-muted-foreground/80 h-11 text-lg font-semibold md:text-lg"
                  {...field}
                />
              </FormControl>
              <FormDescription className="text-xs">
                Para R$ 10,00, digite 1000.
              </FormDescription>
              <FormMessage role="alert" />
            </FormItem>
          )}
        />
        <FormField
          control={control}
          name="transactionDate"
          rules={{ deps: isInstallment ? "installmentsCount" : undefined }}
          render={({ field }) => (
            <FormItem className="grid-cols-1">
              <FormLabel required className="text-left">
                {dateLabel}
              </FormLabel>
              <FormControl>
                <DateOfBirthPicker
                  ref={field.ref}
                  triggerClassName="h-11 tabular-nums border-muted-foreground/80 dark:border-muted-foreground/80"
                  showCalendarIcon
                  locale={ptBR}
                  aria-label={`${dateLabel}, ${field.value?.toLocaleDateString("pt-BR") ?? "selecione a data"}`}
                  startMonth={new Date(1900, 0, 1)}
                  endMonth={
                    new Date(
                      Math.max(
                        new Date().getFullYear() + DATE_RANGE_YEARS,
                        field.value?.getFullYear() ?? 0
                      ),
                      11,
                      31
                    )
                  }
                  date={field.value}
                  onSelectDate={field.onChange}
                  placeholder="Selecione a data"
                />
              </FormControl>
              <FormMessage role="alert" />
            </FormItem>
          )}
        />
      </div>
      {!transaction && <InstallmentFields />}
      <FormField
        control={control}
        name="description"
        render={({ field }) => (
          <FormItem className="grid-cols-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <FormLabel>
                Descrição{" "}
                <span className="text-muted-foreground font-normal">
                  (opcional)
                </span>
              </FormLabel>
              <span
                aria-hidden="true"
                className="text-muted-foreground text-xs tabular-nums"
              >
                {field.value.length}/{MAX_DESCRIPTION_LENGTH}
              </span>
            </div>
            <FormControl>
              <Textarea
                className="border-muted-foreground/80 min-h-20 resize-y"
                maxLength={MAX_DESCRIPTION_LENGTH}
                placeholder="Adicione uma observação"
                {...field}
              />
            </FormControl>
            <FormMessage role="alert" />
          </FormItem>
        )}
      />
    </section>
  );
}
