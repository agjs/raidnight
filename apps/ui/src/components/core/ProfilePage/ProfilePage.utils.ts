import type { ReactNode } from "react";

import type { IPlayerProfile } from "@/lib/character/Character.types";

import {
  COPY,
  SEPARATOR
} from "@/components/core/ProfilePage/ProfilePage.constants";

type GameOf = NonNullable<IPlayerProfile["game"]>;
type TalentOf = GameOf["talents"][number];
type SupplyOf = GameOf["supplies"][number];

/** A player's address, the same words the Armory uses: /player/brakk-stonehollow. Names are unique in the game. */
export function playerPath(player: { name: string; surname: string }): string {
  const slug = `${player.name}-${player.surname}`
    .toLowerCase()
    .replace(/\s+/g, "-");

  return `/player/${encodeURIComponent(slug)}`;
}

/** "1 March 2026", as the community's calendar writes it. */
export function formatLongDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

/** "1 March", the day and month a gear read happened on. */
export function formatDayMonth(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long"
  });
}

export function formatScore(score: number): string {
  return score.toLocaleString("en-GB");
}

/** An average item level, always with its one decimal: "64.0". */
export function formatItemLevel(itemLevel: number): string {
  return itemLevel.toFixed(1);
}

/** "Warrior 31 · Arms 20": each tree and its points. */
export function talentTreesText(talent: TalentOf): string {
  return talent.trees
    .map((tree) => `${tree.name} ${String(tree.points)}`)
    .join(SEPARATOR);
}

export function attendanceText(attended: number, of: number): string {
  if (of === 0) {
    return COPY.noneYet;
  }

  return `${String(attended)} of ${String(of)} ${COPY.attendedOf}`;
}

/** The skill shown after a profession's name: "225 / 300", or just "225" when no maximum is known. */
export function skillText(skill: number, maxSkill: number | null): string {
  if (maxSkill === null || maxSkill === 0) {
    return String(skill);
  }

  return `${String(skill)} / ${String(maxSkill)}`;
}

export function recipesWord(count: number): string {
  if (count === 1) {
    return COPY.recipeSingular;
  }

  return COPY.recipePlural;
}

export function suppliesFor(
  game: GameOf | null,
  profession: string
): SupplyOf[] {
  return (
    game?.supplies.filter((supply) => supply.profession === profession) ?? []
  );
}

/** The gear is laid out in two columns, so the grid needs half as many rows as there are items. */
export function gearRowTemplate(itemCount: number): string {
  return `repeat(${String(Math.ceil(itemCount / 2))}, auto)`;
}

export function sinceText(memberSince: string | null): string | null {
  if (memberSince === null || memberSince === "") {
    return null;
  }

  return formatLongDate(memberSince);
}

/** Whether a slot was filled, so an empty one is left out of the page. */
export function hasNode(node: ReactNode): boolean {
  return Boolean(node);
}

/** A value that is there and not empty. */
export function hasText(value: string | null | undefined): value is string {
  return value !== undefined && value !== null && value !== "";
}

/** "In Mendra's Guild" when the community has a name; "In this community" otherwise. */
export function communityHeading(community: string | null | undefined): string {
  if (hasText(community)) {
    return `${COPY.inCommunity} ${community}`;
  }

  return COPY.inThisCommunity;
}
