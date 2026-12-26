import { groupOf } from "../roles/roles";
import type { IRosterChange, Slot } from "./roster.types";

// Per boss: each in-raid player's slot, the changes from the boss before, and short groups.
export function changesBetween(
  previous: Record<string, Slot> | null,
  next: Record<string, Slot>,
  names: Map<string, string>
): IRosterChange[] {
  return previous === null
    ? []
    : Object.keys(next).flatMap((id) =>
        changeFor(
          id,
          previous[id] ?? "out",
          next[id] ?? "out",
          names.get(id) ?? id
        )
      );
}

function changeFor(
  id: string,
  before: Slot,
  after: Slot,
  name: string
): IRosterChange[] {
  if (before === "out" && after !== "out") {
    return [{ id, name, kind: "in", to: after }];
  }

  if (before !== "out" && after === "out") {
    return [{ id, name, kind: "out", from: before }];
  }

  if (
    before !== "out" &&
    after !== "out" &&
    groupOf(before) !== groupOf(after)
  ) {
    return [{ id, name, kind: "switch", from: before, to: after }];
  }

  return [];
}
