import type { ICharacter } from "@/lib/character/Character.types";
import type { ISpec, RaidRole } from "@/lib/game/Game.types";

import {
  COPY,
  STEP_ART,
  STEP_TITLES,
  TOTAL_STEPS
} from "@/features/setup/components/SetupFlow/SetupFlow.constants";

/** Steps run from 1 to TOTAL_STEPS; the first step's bar is hidden until a character is ready. */
export function nextStep(step: number): number {
  return Math.min(TOTAL_STEPS, step + 1);
}

export function previousStep(step: number): number {
  return Math.max(1, step - 1);
}

export function stepEyebrow(step: number, adding: boolean): string {
  if (adding) {
    return COPY.anotherCharacter;
  }

  return `${COPY.stepPrefix} ${String(step)} ${COPY.stepSuffix}`;
}

export function stepTitle(step: number, adding: boolean): string {
  if (adding) {
    return COPY.addCharacter;
  }

  const title: string | undefined = STEP_TITLES[step - 1];

  return title ?? STEP_TITLES[0];
}

export function stepArt(step: number): string {
  const art: string | undefined = STEP_ART[step - 1];

  return art ?? STEP_ART[0];
}

/** Continue is for the first step only once a character is chosen or typed in. */
export function showsNav(step: number, characterReady: boolean): boolean {
  return !(step === 1 && !characterReady);
}

/** The character's role follows its main spec; a spec not found counts as melee. */
export function roleOfMain(specs: ISpec[], spec: string): RaidRole {
  const main = specs.find((s) => s.id === spec);

  return main?.role ?? "melee";
}

export function firstNameMissing(character: ICharacter): boolean {
  return character.firstName.trim() === "";
}
