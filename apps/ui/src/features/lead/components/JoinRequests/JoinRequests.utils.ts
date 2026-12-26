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

export function messageLineOf(message: string | null): string | null {
  if (message === null || message === "") {
    return null;
  }

  return `${COPY.quote}${message}${COPY.quote}`;
}

export function declinedMessage(name: string): string {
  return `${name}${COPY.declinedSuffix}`;
}

export function acceptedMessage(name: string): string {
  return `${name}${COPY.acceptedSuffix}`;
}
