import { GEAR_BARS } from "./gear-bar.constants";
import {
  type GearVerdict,
  type IGearBar,
  type IGearStanding,
} from "./gear-bar.types";

/*
 * The gear bar of a raid: a minimum gear score, picked as one of a few named steps. Pure. The one place that
 * says what a stored minimum means and whether a character meets it; sign-up, the raid page, the bot and the
 * replacement offers all ask here.
 */

/** The step a stored minimum stands on: the highest step it reaches. Null, or a number under the first step, is no bar. */
export function gearBarOf(gearMin: number | null | undefined): IGearBar | null {
  return gearMin === null || gearMin === undefined
    ? null
    : (GEAR_BARS.findLast((bar) => bar.score <= gearMin) ?? null);
}

/** A minimum as it is stored: the score of the step it stands on, or null. */
export function gearMinOf(gearMin: number | null | undefined): number | null {
  return gearBarOf(gearMin)?.score ?? null;
}

/** Whether a number is exactly one of the steps. */
export function isGearStep(score: number): boolean {
  return GEAR_BARS.some((bar) => bar.score === score);
}

export function gearVerdictOf(
  bar: IGearBar | null,
  gear: IGearStanding
): GearVerdict {
  if (bar === null) {
    return "none";
  }

  if (!gear.verified || gear.score === null) {
    return "unmeasured";
  }

  return gear.score >= bar.score ? "ok" : "below";
}

/** The requirement in a line, as the raid page and the bot's card show it. */
export function gearNeedLine(bar: IGearBar): string {
  return `Needs: ${bar.name} · gear score ${bar.score}`;
}

function lowerFirst(text: string): string {
  return text.charAt(0).toLowerCase() + text.slice(1);
}

/*
 * What a player is told when the bar turns their sign-up away: the numbers, what the bar means, and that a
 * leader can let them in. Factual and kind: it is about the gear, never about the player.
 */
export function gearRefusalText(input: {
  name: string;
  bar: IGearBar;
  gear: IGearStanding;
}): string {
  const { name, bar, gear } = input;
  const asks = `This raid asks for gear score ${bar.score} (${bar.name}: ${lowerFirst(bar.about)}).`;

  if (!gear.verified) {
    return `${asks} ${name}'s gear is not on record yet: verify ${name} with Battle.net on your profile, or ask a leader to let you in.`;
  }

  if (gear.score === null) {
    return `${asks} ${name}'s gear has not been read from the game yet: try again a little later, or ask a leader to let you in.`;
  }

  return `${asks} ${name} is at ${gear.score}, so you are not signed up yet. A leader can let you in anyway.`;
}

/*
 * The same facts for the bot's card, a row each and each on one line: where the character's gear stands, and
 * what the player can do. The card's heading already says what the raid asks for.
 */
export function gearStandingRows(input: {
  bar: IGearBar;
  gear: IGearStanding;
}): { gear: string; next: string } {
  const { bar, gear } = input;

  if (!gear.verified) {
    return {
      gear: "Not on record yet",
      next: "Verify with Battle.net on your profile, or ask a leader",
    };
  }

  if (gear.score === null) {
    return {
      gear: "Not read from the game yet",
      next: "Try again a little later, or ask a leader",
    };
  }

  return {
    gear: `Gear score ${gear.score}, under the ${bar.score} asked for`,
    next: "A leader can let you in anyway",
  };
}

/** The notice a player gets when a leader lets them in despite the bar. */
export function gearLetInText(input: {
  by: string;
  raidName: string;
  when: string;
}): string {
  return `${input.by} let you in to ${input.raidName} on ${input.when}. You are signed up.`;
}
