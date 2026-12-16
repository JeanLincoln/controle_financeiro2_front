import { useRef, type FocusEvent, type PointerEvent } from "react";

export function useRelationDialogFocus() {
  const trigger = useRef<HTMLButtonElement | null>(null);
  const createButton = useRef<HTMLButtonElement | null>(null);

  function rememberTrigger(
    event: FocusEvent<HTMLDivElement> | PointerEvent<HTMLDivElement>
  ) {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest("button");
    if (button && event.currentTarget.contains(button))
      trigger.current = button;
  }
  function restoreFocus(event: Event) {
    const target = trigger.current?.isConnected
      ? trigger.current
      : createButton.current;
    if (!target) return;
    event.preventDefault();
    target.focus();
  }
  return { rememberTrigger, restoreFocus, createButton };
}
