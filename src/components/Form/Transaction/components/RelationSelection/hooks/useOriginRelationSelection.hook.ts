import { useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import type { OriginFormOrigin } from "@/components/Form/Origin/Origin.form";
import { useDeleteOrigin } from "@/store/requests/origin/useDeleteOrigin.request";

import type { TransactionFormSchemaType } from "../../../TransactionForm.schema";
import { RELATION_GROUPS } from "./useRelationSelection.hook";

export const useOriginRelationSelection = () => {
  const { control, setValue } = useFormContext<TransactionFormSchemaType>();
  const { handleDeleteOrigin, isLoading: isDeletingOrigin } = useDeleteOrigin();

  const [originDialogOrigin, setOriginDialogOrigin] =
    useState<OriginFormOrigin | null>(null);
  const [isOriginDialogOpen, setIsOriginDialogOpen] = useState(false);
  const [originPendingDeletion, setOriginPendingDeletion] =
    useState<OriginFormOrigin | null>(null);

  const originId = useWatch({ control, name: RELATION_GROUPS.ORIGIN });

  const openOriginCreationDialog = () => {
    setOriginDialogOrigin(null);
    setIsOriginDialogOpen(true);
  };

  const openOriginEditionDialog = (origin: OriginFormOrigin) => {
    setOriginDialogOrigin(origin);
    setIsOriginDialogOpen(true);
  };

  const handleOriginDialogOpenChange = (isOpen: boolean) => {
    setIsOriginDialogOpen(isOpen);

    if (!isOpen) {
      setOriginDialogOrigin(null);
    }
  };

  const handleOriginSuccess = (origin?: OriginFormOrigin) => {
    if (origin) {
      setValue(RELATION_GROUPS.ORIGIN, origin.id, {
        shouldDirty: true,
        shouldValidate: true
      });
    }

    handleOriginDialogOpenChange(false);
  };

  const handleOriginSelect = (origin: OriginFormOrigin) =>
    setValue(RELATION_GROUPS.ORIGIN, originId === origin.id ? 0 : origin.id, {
      shouldDirty: true,
      shouldValidate: true
    });

  const openOriginDeletionDialog = (origin: OriginFormOrigin) => {
    setOriginPendingDeletion(origin);
  };

  const handleOriginDeletionDialogOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      setOriginPendingDeletion(null);
    }
  };

  const confirmOriginDeletion = async () => {
    if (!originPendingDeletion) return;

    const isDeleted = await handleDeleteOrigin(originPendingDeletion.id);

    if (isDeleted !== true) return isDeleted;

    if (originId === originPendingDeletion.id) {
      setValue(RELATION_GROUPS.ORIGIN, 0, {
        shouldDirty: true,
        shouldValidate: true
      });
    }

    setOriginPendingDeletion(null);
    return true;
  };

  return {
    originId,
    originDialogOrigin,
    isOriginDialogOpen,
    openOriginCreationDialog,
    openOriginEditionDialog,
    handleOriginDialogOpenChange,
    handleOriginSuccess,
    handleOriginSelect,
    originPendingDeletion,
    isDeletingOrigin,
    openOriginDeletionDialog,
    handleOriginDeletionDialogOpenChange,
    confirmOriginDeletion
  };
};
