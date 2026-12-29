import { useState } from "react";

interface UseRelationOptionMenuOptions {
  onEdit: () => void;
  onDelete: () => void;
}

export function useRelationOptionMenu({
  onEdit,
  onDelete
}: UseRelationOptionMenuOptions) {
  const [isOpen, setIsOpen] = useState(false);

  function selectAction(event: Event, action: () => void) {
    event.preventDefault();
    setIsOpen(false);
    action();
  }

  return {
    isOpen,
    setIsOpen,
    selectEdit: (event: Event) => selectAction(event, onEdit),
    selectDelete: (event: Event) => selectAction(event, onDelete)
  };
}
