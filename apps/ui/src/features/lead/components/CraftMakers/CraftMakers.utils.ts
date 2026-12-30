import { cn } from "@/lib/classnames/cn";
import { CLASSES, classColour } from "@/lib/game/classes";

import { playerPath } from "@/components/core/ProfilePage/ProfilePage.utils";

import {
  COPY,
  MAKERS_SHOWN
} from "@/features/lead/components/CraftMakers/CraftMakers.constants";
import type {
  ICraftMakerLinkView,
  ICraftMakersView
} from "@/features/lead/components/CraftMakers/CraftMakers.types";
import type { TCraftMaker } from "@/features/lead/components/CraftRecipe/CraftRecipe.types";

/** A class's colour, when the class is one the game has; a maker of an unknown class keeps the text colour. */
export function colourOf(cls: string): string | undefined {
  const known = CLASSES.find((name) => name === cls);

  if (known === undefined) {
    return undefined;
  }

  return classColour(known);
}

export function linkOf(maker: TCraftMaker): ICraftMakerLinkView {
  return {
    key: maker.characterId,
    to: playerPath(maker),
    name:
      maker.altName === undefined
        ? maker.name
        : `${maker.name} (${maker.altName})`,
    colour: colourOf(maker.cls)
  };
}

// .craft-makers: the makers of one item. Expanded, the list may use 70% of the row (the `!` beats the context rules).
const CRAFT_MAKERS =
  "flex flex-wrap gap-x-3 gap-y-1 justify-end text-[14px] font-bold [&_a]:not-italic [&_a]:no-underline [&_i]:not-italic [&_i]:no-underline";

export function classNameOf(isExpanded: boolean): string {
  return cn(CRAFT_MAKERS, isExpanded && "max-w-[70%]!");
}

export function toggleLabelOf(isExpanded: boolean, more: number): string {
  if (isExpanded) {
    return COPY.showFewer;
  }

  return `${COPY.morePrefix}${String(more)}${COPY.moreSuffix}`;
}

/** The makers the list shows now: all of them when expanded, else the first few. */
export function visibleMakers(
  makers: TCraftMaker[],
  isExpanded: boolean
): TCraftMaker[] {
  if (isExpanded) {
    return makers;
  }

  return makers.slice(0, MAKERS_SHOWN);
}

export function buildMakersView(
  makers: TCraftMaker[],
  isExpanded: boolean,
  onToggle: () => void
): ICraftMakersView {
  const more = makers.length - MAKERS_SHOWN;

  return {
    className: classNameOf(isExpanded),
    links: visibleMakers(makers, isExpanded).map(linkOf),
    hasMore: more > 0,
    isExpanded,
    toggleLabel: toggleLabelOf(isExpanded, more),
    onToggle
  };
}
