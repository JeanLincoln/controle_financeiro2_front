import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import type { Origin } from "@/entities/origin.entity";
import { useOriginCreate } from "@/store/requests/origin/useOriginCreate.request";
import { useOriginUpdate } from "@/store/requests/origin/useOriginUpdate.request";

import type { OriginFormOrigin } from "../Origin.form";
import {
  originFormDefaultValues,
  OriginFormSchema
} from "../OriginForm.schema";

export type CreateOrUpdateOrigin = Omit<
  Origin,
  "id" | "createdAt" | "updatedAt"
>;

type UseOriginFormProps = {
  origin?: OriginFormOrigin;
  successCallback?: (origin?: Origin) => void;
};

export function useOriginForm({
  origin,
  successCallback
}: UseOriginFormProps = {}) {
  const form = useForm({
    resolver: zodResolver(OriginFormSchema),
    defaultValues: useMemo(() => originFormDefaultValues(origin), [origin])
  });

  const errorCallback = () =>
    form.setError("root", {
      message: "Não foi possível salvar a origem. Tente novamente."
    });
  const { handleCreateOrigin, isLoading: isCreating } = useOriginCreate({
    successCallback,
    errorCallback
  });
  const { handleUpdateOrigin, isLoading: isUpdating } = useOriginUpdate({
    successCallback,
    errorCallback
  });

  const onSubmit = (data: CreateOrUpdateOrigin) => {
    if (origin) {
      return handleUpdateOrigin(origin.id, data);
    }

    return handleCreateOrigin(data);
  };

  const isLoading = isCreating || isUpdating;

  useEffect(() => {
    form.reset(originFormDefaultValues(origin));
  }, [form, origin]);

  return {
    form,
    onSubmit,
    isLoading
  };
}
