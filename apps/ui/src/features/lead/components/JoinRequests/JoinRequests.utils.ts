import { GROUP_NAME } from "@/lib/game/specs";
import { WEEKDAYS } from "@/lib/time/weekdays.constants";

import type { IJoinRequest } from "@/features/lead/Lead.types";
import { COPY } from "@/features/lead/components/JoinRequests/JoinRequests.constants";

export function headlineOf(count: number): string {
  if (count === 1) {
    return COPY.singleHeadline;
  }

  return `${String(count)}${COPY.manyHeadlineSuffix}`;
}

export function nameLineOf(name: string, realName: string | null): string {
  if (realName === null || realName === "") {
    return name;
  }

  return `${name} (${realName})`;
}

export function charactersLineOf(
  characters: IJoinRequest["characters"]
): string {
  if (characters.length === 0) {
    return COPY.noCharacter;
  }

  return characters
    .map(
      (character) =>
        `${character.firstName}, ${character.spec} ${character.cls}`
    )
    .join(COPY.charactersSeparator);
}

/** What the person offers: the character they apply with, what they can play and the evenings that suit them. */
export function offerLineOf(
  request: Pick<
    IJoinRequest,
    "characters" | "characterId" | "groups" | "weekdays"
  >
): string | null {
  const character = request.characters.find(
    ({ id }) => id === request.characterId
  );
  const parts = [
    character === undefined ? "" : `${COPY.appliesWith}${character.firstName}`,
    request.groups.map((group) => GROUP_NAME[group]).join(", "),
    WEEKDAYS.filter((_, day) => request.weekdays.includes(day)).join(", ")
  ].filter((part) => part !== "");

  return parts.length === 0 ? null : parts.join(COPY.charactersSeparator);
}

export function declinedMessage(name: string): string {
  return `${name}${COPY.declinedSuffix}`;
}

export function acceptedMessage(name: string): string {
  return `${name}${COPY.acceptedSuffix}`;
}
