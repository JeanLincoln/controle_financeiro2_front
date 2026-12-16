import type { ReactNode } from "react";
import { LoaderCircle, X, type LucideIcon } from "lucide-react";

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
import { IconSelector } from "@/components/IconSelector/IconSelector.component";
import { Input } from "@/components/Input/Input.component";
import { Textarea } from "@/components/Textarea/Textarea.component";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from "../Form.component";
import {
  useRelationFormDialog,
  type UseRelationFormDialogOptions
} from "./hooks/useRelationFormDialog.hook";

export interface RelationDialogControls {
  onCancel: () => void;
  onCloseAutoFocus: (event: Event) => void;
}

interface RelationFormDialogProps
  extends RelationDialogControls,
    Omit<UseRelationFormDialogOptions, "onCancel"> {
  title: string;
  description: string;
  nameExample: string;
  submitLabel: string;
  symbol: LucideIcon;
  children?: ReactNode;
}

export function RelationFormDialog({
  title,
  description,
  nameExample,
  submitLabel,
  symbol: Symbol,
  form,
  onSubmit,
  isSaving,
  onCancel,
  onCloseAutoFocus,
  children
}: RelationFormDialogProps) {
  const { busy, color, error, handleOpenChange, handleSubmit } =
    useRelationFormDialog({ form, onSubmit, isSaving, onCancel });
  const controlClass =
    "h-11 border-muted-foreground/80 dark:border-muted-foreground/80";

  return (
    <Form {...form}>
      <Dialog open onOpenChange={handleOpenChange}>
        <DialogContent
          showCloseButton={false}
          onCloseAutoFocus={onCloseAutoFocus}
          onInteractOutside={(event) => event.preventDefault()}
          className="bg-card flex max-h-[calc(100dvh-1.5rem)] flex-col gap-0 overflow-hidden rounded-xl p-0 motion-reduce:animate-none sm:max-w-lg"
        >
          <DialogHeader className="relative flex-row items-start gap-3 border-b p-4 text-left sm:p-5">
            <span className="bg-muted text-foreground grid size-10 shrink-0 place-items-center rounded-md">
              <Symbol aria-hidden="true" className="size-5" />
            </span>
            <div className="min-w-0 space-y-1 pr-7 wrap-anywhere">
              <DialogTitle className="text-lg leading-snug">
                {title}
              </DialogTitle>
              <DialogDescription>{description}</DialogDescription>
            </div>
          </DialogHeader>
          <form
            noValidate
            className="flex min-h-0 flex-col"
            onSubmit={handleSubmit}
          >
            <div className="min-h-0 overflow-y-auto p-4 sm:p-5">
              <fieldset disabled={busy} className="min-w-0 space-y-4">
                {children}
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem className="min-w-0">
                      <FormLabel required>Nome</FormLabel>
                      <FormControl>
                        <Input
                          required
                          className={controlClass}
                          placeholder={nameExample}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage role="alert" />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem className="min-w-0">
                      <FormLabel>
                        Descrição{" "}
                        <span className="text-muted-foreground font-normal">
                          (opcional)
                        </span>
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          className="border-muted-foreground/80 min-h-20 resize-y"
                          placeholder="Adicione uma observação"
                          {...field}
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
                            disabled={busy}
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
                            disabled={busy}
                          />
                        </FormControl>
                        <FormMessage role="alert" />
                      </FormItem>
                    )}
                  />
                </div>
              </fieldset>
            </div>
            <div className="bg-card shrink-0 space-y-3 border-t p-4 sm:p-5">
              {error && (
                <p role="alert" className="text-destructive text-sm">
                  {error}
                </p>
              )}
              <DialogFooter className="grid grid-cols-[auto_minmax(0,1fr)] sm:flex">
                <DialogClose asChild>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={busy}
                    className="h-11"
                  >
                    Cancelar
                  </Button>
                </DialogClose>
                <Button
                  type="submit"
                  disabled={busy}
                  className="h-11"
                  aria-live="polite"
                >
                  {busy && (
                    <LoaderCircle
                      aria-hidden="true"
                      className="motion-safe:animate-spin"
                    />
                  )}
                  {busy ? "Salvando…" : submitLabel}
                </Button>
              </DialogFooter>
            </div>
          </form>
          <DialogClose asChild>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              aria-label="Fechar"
              disabled={busy}
              className="absolute top-3 right-3 size-10"
            >
              <X aria-hidden="true" />
            </Button>
          </DialogClose>
        </DialogContent>
      </Dialog>
    </Form>
  );
}
