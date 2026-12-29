import { LoaderCircle } from "lucide-react";

import { Button } from "@/components/Button/Button.component";
import { ColorPicker } from "@/components/ColorPicker/ColorPicker.component";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/Dialog/Dialog.component";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from "@/components/Form/Form.component";
import { IconSelector } from "@/components/IconSelector/IconSelector.component";
import { Input } from "@/components/Input/Input.component";
import type { PaymentMethod } from "@/entities/paymentMethod.entity";

import { usePaymentMethodForm } from "./hooks/usePaymentMethodForm.hook";
import { MAX_PAYMENT_METHOD_NAME_LENGTH } from "./PaymentMethodForm.schema";

const controlClass =
  "h-11 border-muted-foreground/80 dark:border-muted-foreground/80";

interface PaymentMethodFormProps {
  method?: PaymentMethod;
  onClose: () => void;
  onSuccess: (created?: PaymentMethod) => void;
  onCloseAutoFocus: (event: Event) => void;
}

export function PaymentMethodForm({
  method,
  onClose,
  onCloseAutoFocus,
  onSuccess
}: PaymentMethodFormProps) {
  const { form, color, formError, isSaving, handleOpenChange, onSubmit } =
    usePaymentMethodForm({ method, onClose, onSuccess });

  return (
    <Dialog open onOpenChange={handleOpenChange}>
      <DialogContent
        onCloseAutoFocus={onCloseAutoFocus}
        showCloseButton={!isSaving}
      >
        <DialogHeader>
          <DialogTitle>
            {method ? "Editar método de pagamento" : "Novo método de pagamento"}
          </DialogTitle>
          <DialogDescription>
            Personalize como o método aparece no formulário de transações.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form className="space-y-4" noValidate onSubmit={onSubmit}>
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel required>Nome</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      required
                      readOnly={isSaving}
                      className={controlClass}
                      maxLength={MAX_PAYMENT_METHOD_NAME_LENGTH}
                      placeholder="Ex.: Transferência"
                    />
                  </FormControl>
                  <FormMessage role="alert" />
                </FormItem>
              )}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="color"
                render={({ field }) => (
                  <FormItem className="min-w-0">
                    <FormLabel required>Cor</FormLabel>
                    <FormControl>
                      <ColorPicker
                        className={controlClass}
                        {...field}
                        disabled={isSaving}
                      />
                    </FormControl>
                    <FormMessage role="alert" />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="icon"
                render={({ field }) => (
                  <FormItem className="min-w-0">
                    <FormLabel required>Ícone</FormLabel>
                    <FormControl>
                      <IconSelector
                        className={controlClass}
                        {...field}
                        color={color}
                        disabled={isSaving}
                      />
                    </FormControl>
                    <FormMessage role="alert" />
                  </FormItem>
                )}
              />
            </div>
            {formError && (
              <p role="alert" className="text-destructive text-sm">
                {formError}
              </p>
            )}
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline" disabled={isSaving}>
                  Cancelar
                </Button>
              </DialogClose>
              <Button type="submit" disabled={isSaving} aria-busy={isSaving}>
                {isSaving && (
                  <LoaderCircle
                    aria-hidden="true"
                    className="motion-safe:animate-spin"
                  />
                )}
                {isSaving ? "Salvando…" : "Salvar método"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
