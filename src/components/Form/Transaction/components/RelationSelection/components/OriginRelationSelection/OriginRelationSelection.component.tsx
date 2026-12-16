import {
  OriginForm,
  type OriginFormOrigin
} from "@/components/Form/Origin/Origin.form";

import { useOriginRelationSelection } from "../../hooks/useOriginRelationSelection.hook";
import { useRelationDialogFocus } from "../../hooks/useRelationDialogFocus.hook";
import { RelationDeleteDialog } from "../RelationDeleteDialog/RelationDeleteDialog.component";
import { RelationListHeader } from "../RelationListHeader/RelationListHeader.component";
import { RelationListState } from "../RelationListState/RelationListState.component";
import { RelationOptionCard } from "../RelationOptionCard/RelationOptionCard.component";

type OriginRelationSelectionProps = {
  origins: OriginFormOrigin[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
};

export function OriginRelationSelection({
  origins,
  isLoading,
  isError,
  onRetry
}: OriginRelationSelectionProps) {
  const {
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
  } = useOriginRelationSelection();

  const { rememberTrigger, restoreFocus, createButton } =
    useRelationDialogFocus();
  return (
    <div
      className="space-y-2"
      onFocusCapture={rememberTrigger}
      onPointerDownCapture={rememberTrigger}
    >
      <RelationListHeader
        ref={createButton}
        action="Nova origem"
        description="Escolha uma origem."
        onCreate={openOriginCreationDialog}
      />
      <RelationListState
        relation="origin"
        isLoading={isLoading}
        isError={isError}
        isEmpty={origins.length === 0}
        onRetry={onRetry}
      >
        <div className="grid grid-cols-1 gap-1">
          {origins.map((origin) => (
            <RelationOptionCard
              key={origin.id}
              option={origin}
              isSelected={originId === origin.id}
              onSelect={() => handleOriginSelect(origin)}
              onEdit={() => openOriginEditionDialog(origin)}
              onDelete={() => openOriginDeletionDialog(origin)}
            />
          ))}
        </div>
      </RelationListState>
      {isOriginDialogOpen && (
        <OriginForm
          onCloseAutoFocus={restoreFocus}
          onCancel={() => handleOriginDialogOpenChange(false)}
          origin={originDialogOrigin ?? undefined}
          onSuccess={handleOriginSuccess}
        />
      )}
      {originPendingDeletion && (
        <RelationDeleteDialog
          relationType="origem"
          relationName={originPendingDeletion.name}
          onCancel={() => handleOriginDeletionDialogOpenChange(false)}
          onCloseAutoFocus={restoreFocus}
          isLoading={isDeletingOrigin}
          onConfirm={confirmOriginDeletion}
        />
      )}
    </div>
  );
}
