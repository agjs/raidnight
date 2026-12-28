import { roleGroup } from "@/lib/game/specs";

import { COPY } from "@/features/raid/components/LineUp/LineUpEdit.constants";
import type {
  DropTarget,
  ILineUpDrop,
  ILineUpDropContext
} from "@/features/raid/components/LineUp/LineUpEdit.types";

const NONE: ILineUpDrop = { kind: "none" };

/** Capitalises the first letter and ends the text with a full stop, unless it already ends with punctuation. */
export function sentence(text: string): string {
  const capitalised = text.charAt(0).toUpperCase() + text.slice(1);

  return /[.!?]$/.test(capitalised) ? capitalised : `${capitalised}.`;
}

export function fullGroupMessage(number: number, name: string): string {
  return `${COPY.fullGroupStart}${String(number)}${COPY.fullGroupMiddle}${name}${COPY.fullGroupEnd}`;
}

function playerDrop(
  target: Extract<DropTarget, { kind: "player" }>,
  context: ILineUpDropContext
): ILineUpDrop {
  if (target.id === context.id) {
    return NONE;
  }

  if (target.party !== undefined) {
    if (context.partyNumber === target.party.number) {
      return NONE;
    }

    const party = target.party.number;

    if (target.party.full) {
      return {
        kind: "change",
        action: { kind: "group", party, swapWith: target.id }
      };
    }

    return { kind: "change", action: { kind: "group", party } };
  }

  if (context.role === "leader") {
    return { kind: "change", action: { kind: "swap", with: target.id } };
  }

  return NONE;
}

function partyDrop(
  target: Extract<DropTarget, { kind: "party" }>,
  context: ILineUpDropContext
): ILineUpDrop {
  if (context.partyNumber === target.number) {
    return NONE;
  }

  if (target.full) {
    return { kind: "full", number: target.number };
  }

  return { kind: "change", action: { kind: "group", party: target.number } };
}

function leaderDrop(
  target: DropTarget,
  context: ILineUpDropContext
): ILineUpDrop {
  if (target.kind === "role") {
    const { slot } = context;

    // already in that row: nothing to do
    if (
      slot !== undefined &&
      slot !== "out" &&
      roleGroup(slot) === target.group
    ) {
      return NONE;
    }

    // the server picks the role the player plays in that row, and brings them in when they sit out
    return { kind: "change", action: { kind: "place", group: target.group } };
  }

  if (target.kind === "out") {
    if (context.slot === "out") {
      return NONE;
    }

    return { kind: "change", action: { kind: "sit" } };
  }

  return NONE;
}

/** Turns a drop into the one change the server is asked to make. Helpers can only move between groups. */
export function dropResult(
  target: DropTarget,
  context: ILineUpDropContext
): ILineUpDrop {
  if (target.kind === "player") {
    return playerDrop(target, context);
  }

  if (target.kind === "party") {
    return partyDrop(target, context);
  }

  if (context.role !== "leader") {
    return NONE;
  }

  return leaderDrop(target, context);
}
