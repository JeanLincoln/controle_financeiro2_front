import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from "@/components/Form/Form.component";
import { Input } from "@/components/Input/Input.component";
import {
  formatInstallmentAmount,
  formatInstallmentDate,
  MAX_INSTALLMENTS
} from "@/utils/installments.utils";

import { MIN_INSTALLMENTS } from "../../TransactionForm.schema";
import { useInstallmentFields } from "./hooks/useInstallmentFields.hook";

export function InstallmentFields() {
  const { control, enabled, amount, preview, changeInstallment } =
    useInstallmentFields();
  return (
    <div className="space-y-3 border-y py-2">
      <FormField
        control={control}
        name="isInstallment"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="flex min-h-10 w-full cursor-pointer items-center justify-between gap-2">
              Parcelar transação
              <FormControl>
                <input
                  ref={field.ref}
                  className="bg-muted border-muted-foreground checked:bg-primary checked:before:bg-primary-foreground before:bg-foreground h-6 w-11 cursor-pointer appearance-none rounded-full border p-0.5 before:block before:size-4 before:rounded-full checked:before:translate-x-5 motion-safe:before:transition-transform forced-colors:appearance-auto"
                  type="checkbox"
                  checked={field.value}
                  onChange={(event) =>
                    changeInstallment(event.target.checked, field.onChange)
                  }
                />
              </FormControl>
            </FormLabel>
          </FormItem>
        )}
      />
      {enabled && (
        <>
          <FormField
            control={control}
            name="installmentsCount"
            render={({ field }) => (
              <FormItem>
                <FormLabel required>Quantidade de parcelas</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    ref={field.ref}
                    required
                    inputMode="numeric"
                    className="border-muted-foreground/80 h-11"
                    min={MIN_INSTALLMENTS}
                    max={MAX_INSTALLMENTS}
                    step={1}
                    value={Number.isFinite(field.value) ? field.value : ""}
                    onChange={(event) =>
                      field.onChange(event.target.valueAsNumber)
                    }
                  />
                </FormControl>
                <FormMessage role="alert" />
              </FormItem>
            )}
          />
          <p className="text-muted-foreground text-sm">
            De {MIN_INSTALLMENTS} a {MAX_INSTALLMENTS} parcelas mensais. Os
            centavos restantes ficam nas primeiras parcelas.
          </p>
          {preview.length > 0 && (
            <div
              role="region"
              tabIndex={0}
              aria-label="Prévia das parcelas"
              className="max-h-56 overflow-auto rounded-md border"
            >
              <table className="w-full text-sm tabular-nums">
                <caption
                  className="p-2 text-left font-medium"
                  aria-live="polite"
                >
                  Prévia de {preview.length} parcelas —{" "}
                  {formatInstallmentAmount(amount)}
                </caption>
                <thead className="bg-muted sticky top-0">
                  <tr>
                    <th scope="col" className="p-2 text-left">
                      Parcela
                    </th>
                    <th scope="col" className="p-2 text-left">
                      Data
                    </th>
                    <th
                      scope="col"
                      className="p-2 text-right whitespace-nowrap"
                    >
                      Valor
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {preview.map((row) => (
                    <tr key={row.number} className="border-t">
                      <td className="p-2">
                        {row.number}/{preview.length}
                      </td>
                      <td className="p-2">{formatInstallmentDate(row.date)}</td>
                      <td className="p-2 text-right whitespace-nowrap">
                        {formatInstallmentAmount(row.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
