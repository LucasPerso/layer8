import { createEvent, fireEvent } from "@testing-library/react";

/** Drags from onto to, above its middle when clientY is negative, below it otherwise. */
export function drag(from: Element, to: Element, clientY: number) {
  const dataTransfer = { setData: () => {}, effectAllowed: "", dropEffect: "" };
  const at = (make: typeof createEvent.drop) => {
    const e = make(to, { dataTransfer });
    Object.defineProperty(e, "clientY", { value: clientY });
    fireEvent(to, e);
  };
  fireEvent.dragStart(from, { dataTransfer });
  at(createEvent.dragOver);
  at(createEvent.drop);
  fireEvent.dragEnd(from, { dataTransfer });
}
