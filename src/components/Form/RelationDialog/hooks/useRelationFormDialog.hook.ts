import { useRef, type FormEvent } from "react";
import type { SubmitHandler, UseFormReturn } from "react-hook-form";

type RelationFields = {
  name: string;
  description: string;
  color: string;
  icon: string;
};

export interface UseRelationFormDialogOptions {
  form: UseFormReturn<RelationFields>;
  onSubmit: SubmitHandler<RelationFields>;
  isSaving: boolean;
  onCancel: () => void;
}

export function useRelationFormDialog({
  form,
  onSubmit,
  isSaving,
  onCancel
}: UseRelationFormDialogOptions) {
  const submitting = useRef(false);
  const busy = isSaving || form.formState.isSubmitting;

  function handleOpenChange(open: boolean) {
    if (!open && !busy) onCancel();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    event.stopPropagation();
    if (submitting.current || busy) return;

    submitting.current = true;
    form.clearErrors("root");
    void form
      .handleSubmit(onSubmit)(event)
      .finally(() => {
        submitting.current = false;
      });
  }

  return {
    busy,
    color: form.watch("color"),
    error: form.formState.errors.root?.message,
    handleOpenChange,
    handleSubmit
  };
}
