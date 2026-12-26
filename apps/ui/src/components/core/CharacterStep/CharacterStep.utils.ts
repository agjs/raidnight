import type { CSSProperties } from "react";

import type {
  IBattlenetCharacter,
  ICharacter,
  IOwnCharacter
} from "@/lib/character/Character.types";
import type {
  ClassName,
  Faction,
  ISpec,
  RaidRole,
  Region
} from "@/lib/game/Game.types";
import { CLASSES } from "@/lib/game/classes";

import {
  COPY,
  FACTIONS,
  OUTCOME_COPY,
  REGIONS
} from "@/components/core/CharacterStep/CharacterStep.constants";
import type {
  CharacterStage,
  ICharacterPatch
} from "@/components/core/CharacterStep/CharacterStep.types";

/** Names are compared without case, and a Battle.net character with no surname matches on the first name alone. */
export function isSameCharacter(
  account: IBattlenetCharacter,
  draft: ICharacter
): boolean {
  const sameFirst =
    draft.firstName.toLowerCase() === account.firstName.toLowerCase();
  const sameSurname =
    account.surname === null ||
    draft.surname.toLowerCase() === account.surname.toLowerCase();

  return sameFirst && sameSurname && account.region === draft.region;
}

/** Proven already: on the account just signed in with, or verified earlier. */
export function isVerifiedCharacter(
  mine: IOwnCharacter[],
  draft: ICharacter,
  onAccount: boolean
): boolean {
  if (onAccount) {
    return true;
  }

  return mine.some(
    (c) =>
      c.verified === true &&
      c.firstName.toLowerCase() === draft.firstName.toLowerCase() &&
      c.surname.toLowerCase() === draft.surname.toLowerCase()
  );
}

/**
 * Where the step opens: "?how=1" shows the first screen whatever is known; an existing character opens as a summary;
 * a fresh sign-in opens at the list when the account has characters; otherwise at "how".
 */
export function openingStage(input: {
  preview: boolean;
  firstName: string;
  hasAccountCharacters: boolean;
}): CharacterStage {
  if (input.preview) {
    return "how";
  }

  if (input.firstName.trim() !== "") {
    return "yours";
  }

  return input.hasAccountCharacters ? "which" : "how";
}

export function isReadyStage(stage: CharacterStage): boolean {
  return stage === "hand" || stage === "yours";
}

export function outcomeMessage(outcome: string | null): string | null {
  if (outcome === null) {
    return null;
  }

  const message: string | undefined = OUTCOME_COPY[outcome];

  return message ?? null;
}

/** The fields Blizzard gives for a picked character; the spec resets when the class changes. */
export function patchFromAccount(
  picked: IBattlenetCharacter,
  draft: ICharacter,
  specs: ISpec[]
): ICharacterPatch {
  const cls = findClass(picked.cls) ?? draft.cls;
  const first = specs.find((s) => s.cls === cls);
  const classChanged = cls !== draft.cls || draft.spec === "";

  return {
    firstName: picked.firstName,
    surname: picked.surname ?? "",
    region: findRegion(picked.region) ?? draft.region,
    faction: findFaction(picked.faction) ?? draft.faction,
    cls,
    ...(classChanged ? { spec: first?.id ?? draft.spec, secondSpec: null } : {})
  };
}

/** An empty surname is no surname: the page shows nothing for it. */
export function nonEmptyOrNull(value: string | null): string | null {
  if (value === null || value === "") {
    return null;
  }

  return value;
}

export function findClass(value: string | null): ClassName | undefined {
  return CLASSES.find((k) => k === value);
}

export function findRegion(value: string): Region | undefined {
  return REGIONS.find((r) => r === value);
}

export function findFaction(value: string | null): Faction | undefined {
  return FACTIONS.find((f) => f === value);
}

/** "Level 70 · Warrior · EU · Horde": the parts Blizzard gave that are known. */
export function accountDetail(c: IBattlenetCharacter): string {
  const level =
    c.level === null ? null : `${COPY.levelPrefix} ${String(c.level)}`;

  return [level, c.cls, c.region, c.faction].filter(isText).join(" · ");
}

export function pickedDetail(
  draft: ICharacter,
  level: number | null,
  isVerified: boolean
): string {
  const levelText =
    level === null ? null : `${COPY.levelPrefix} ${String(level)}`;
  const proof = isVerified ? COPY.verifiedWithBattlenet : COPY.notVerifiedYet;

  return [levelText, draft.cls, draft.region, draft.faction, proof]
    .filter(isText)
    .join(" · ");
}

export function previewLine(
  draft: ICharacter,
  main: ISpec | undefined,
  second: ISpec | undefined
): string {
  const base = `${draft.cls} · ${main?.name ?? ""} · ${draft.region} · ${draft.faction}`;

  if (second === undefined) {
    return base;
  }

  return `${base} · ${COPY.secondSpecPrefix} ${second.name}`;
}

export function previewName(firstName: string): string {
  return firstName === "" ? COPY.yourName : firstName;
}

export function roleOfMainSpec(main: ISpec | undefined): RaidRole {
  return main?.role ?? "melee";
}

/** Second specs only offer roles the main spec does not already cover. */
export function secondSpecChoices(
  classSpecs: ISpec[],
  mainSpecId: string,
  main: ISpec | undefined
): ISpec[] {
  return classSpecs.filter(
    (s) => s.id !== mainSpecId && main !== undefined && s.role !== main.role
  );
}

function isText(value: string | null): value is string {
  return value !== null;
}

/** A class colour on a name: the text colour, as HEAD sets it. */
export function nameColourStyle(colour: string): CSSProperties {
  return { color: colour };
}

export function startBattlenetLocation(pathname: string): string {
  return `${COPY.battlenetLoginPath}?back=${encodeURIComponent(pathname)}`;
}
