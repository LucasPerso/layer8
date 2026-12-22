import { useState, type DragEvent } from "react";
import { useClient } from "@/lib/react";
import type { Addr } from "@/lib/types";
import { cn } from "@/lib/utils";
import { toast } from "@/shell/Toasts";

/** Which side of a row a dragged item would land on. */
export type Side = "before" | "after";

/**
 * The before argument of a move that puts dragged on side of target among siblings, in their order:
 * the address it lands in front of, "" for the end, or null when the move changes nothing or is not allowed.
 */
export function moveBefore(siblings: Addr[], dragged: Addr, target: Addr, side: Side): Addr | null {
  if (dragged === target || !siblings.includes(dragged) || !siblings.includes(target)) return null;
  const rest = siblings.filter((a) => a !== dragged);
  const at = rest.indexOf(target) + (side === "after" ? 1 : 0);
  if (at === siblings.indexOf(dragged)) return null;
  return rest[at] ?? "";
}

let dragging: Addr | null = null;

/** Lets a row be dragged and dropped on its siblings to move it there; returns the side a drag would land on and the row's drag props. */
export function useReorder(addr: Addr, siblings: Addr[]) {
  const client = useClient();
  const [side, setSide] = useState<Side | null>(null);
  const sideOf = (e: DragEvent<HTMLElement>): Side => {
    const box = e.currentTarget.getBoundingClientRect();
    return e.clientY < box.top + box.height / 2 ? "before" : "after";
  };
  const target = (e: DragEvent<HTMLElement>) => (dragging ? moveBefore(siblings, dragging, addr, sideOf(e)) : null);
  const props = {
    draggable: siblings.includes(addr),
    onDragStart: (e: DragEvent<HTMLElement>) => {
      dragging = addr;
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", addr);
    },
    onDragEnd: () => (dragging = null),
    onDragOver: (e: DragEvent<HTMLElement>) => {
      if (target(e) === null) return setSide(null);
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
      setSide(sideOf(e));
    },
    onDragLeave: () => setSide(null),
    onDrop: (e: DragEvent<HTMLElement>) => {
      const before = target(e);
      const moved = dragging;
      setSide(null);
      dragging = null;
      if (before === null || !moved) return;
      e.preventDefault();
      client.doOps([{ target: moved, action: "move", args: { before } }]).then(([r]) => !r.ok && toast("error", r.message ?? "move failed"));
    },
  };
  return { side, props };
}

/** The line showing where a dragged row would land, at the top or bottom edge of the row under it. */
export function DropLine({ side }: { side: Side }) {
  return <span aria-hidden className={cn("pointer-events-none absolute inset-x-1 h-0.5 rounded-full bg-primary", side === "before" ? "-top-px" : "-bottom-px")} />;
}
