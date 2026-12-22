import { expect, it } from "vitest";
import { moveBefore } from "./reorder";

const list = ["task:a", "task:b", "task:c"];

it("names the sibling a dropped row lands in front of, or the end", () => {
  expect(moveBefore(list, "task:c", "task:a", "before")).toBe("task:a");
  expect(moveBefore(list, "task:a", "task:b", "after")).toBe("task:c");
  expect(moveBefore(list, "task:a", "task:c", "after")).toBe("");
  expect(moveBefore(list, "task:c", "task:a", "after")).toBe("task:b");
});

it("skips drops that change nothing or land outside the siblings", () => {
  expect(moveBefore(list, "task:a", "task:a", "after")).toBeNull();
  expect(moveBefore(list, "task:a", "task:b", "before")).toBeNull();
  expect(moveBefore(list, "task:b", "task:a", "after")).toBeNull();
  expect(moveBefore(list, "task:x", "task:a", "before")).toBeNull();
  expect(moveBefore(list, "task:a", "task:x", "before")).toBeNull();
});
