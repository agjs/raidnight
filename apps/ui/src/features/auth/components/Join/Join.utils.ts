import {
  JOIN_COPY,
  JOIN_ICONS
} from "@/features/auth/components/Join/Join.constants";
import type { IJoinStepView } from "@/features/auth/components/Join/Join.types";

/** How many players already raid in the community, as the invite page words it. */
export function memberLine(members: number): string {
  if (members > 1) {
    return `${String(members)} players raid here, around when each is free.`;
  }

  return JOIN_COPY.noMembersLine;
}

/** The description line is shown only when the community has written one. */
export function aboutText(about: string | null | undefined): string | null {
  if (about === undefined || about === null || about === "") {
    return null;
  }

  return about;
}

export function invalidHeading(expired: boolean): string {
  if (expired) {
    return JOIN_COPY.expired;
  }

  return JOIN_COPY.noLongerWorks;
}

/** The steps under the heading. A visitor signs in first; a known player skips making a character. */
export function buildJoinSteps(
  signedIn: boolean,
  known: boolean
): IJoinStepView[] {
  const steps: IJoinStepView[] = [];

  if (!signedIn) {
    steps.push({
      icon: JOIN_ICONS.signIn,
      title: JOIN_COPY.signInTitle,
      text: JOIN_COPY.signInText
    });
  }

  if (known) {
    steps.push({
      icon: JOIN_ICONS.character,
      title: JOIN_COPY.characterKeptTitle,
      text: JOIN_COPY.characterKeptText
    });
  } else {
    steps.push({
      icon: JOIN_ICONS.makeCharacter,
      title: JOIN_COPY.makeCharacterTitle,
      text: JOIN_COPY.makeCharacterText
    });
  }

  if (!known) {
    steps.push({
      icon: JOIN_ICONS.sayWhen,
      title: JOIN_COPY.sayWhenTitle,
      text: JOIN_COPY.sayWhenText
    });
  }

  steps.push({
    icon: JOIN_ICONS.bot,
    title: JOIN_COPY.botTitle,
    text: JOIN_COPY.botText
  });

  return steps;
}

export function communityNameOf(name: string | undefined): string {
  if (name === undefined) {
    return JOIN_COPY.fallbackName;
  }

  return name;
}
