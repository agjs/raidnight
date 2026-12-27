import {
  COPY,
  DAYS
} from "@/features/how-it-works/components/HowItWorks/HowItWorks.constants";
import type {
  HowEntry,
  IHowMessagePart,
  IHowMoment,
  IHowNextStep
} from "@/features/how-it-works/components/HowItWorks/HowItWorks.types";

/**
 * Where the page sends its reader: a visitor signs in; a player goes to the start page, which is a page load into
 * the community they were last in.
 */
export function nextStepOf(signedIn: boolean): IHowNextStep {
  if (signedIn) {
    return { label: COPY.openRaids, note: null, to: null, href: "/" };
  }

  return {
    label: COPY.signIn,
    note: COPY.signInNote,
    to: "/signin",
    href: null
  };
}

/** A line of a message is known by its words. */
export function lineKey(line: readonly IHowMessagePart[]): string {
  return line.map((part) => part.text).join("");
}

/** "Mon 08:00" is a day and an hour: the day goes on the line between two days, the hour beside the bot's name. */
export function dayAndClock(time: string): { day: string; clock: string } {
  const [short = "", clock = ""] = time.split(" ");

  return { day: DAYS.get(short) ?? short, clock };
}

/**
 * The week as one conversation: the bot's messages in order, each shown answered with its main answer, and between
 * them the things done on the site, as notes.
 */
export function threadOf(moments: readonly IHowMoment[]): HowEntry[] {
  let notes = 0;
  let messages = 0;

  return moments.map((moment): HowEntry => {
    const { title, text, visual } = moment;

    if (visual.kind === "art") {
      notes += 1;

      return { kind: "note", title, text, art: visual, place: notes - 1 };
    }

    messages += 1;

    return {
      kind: "message",
      title,
      text,
      ...dayAndClock(visual.time),
      message: visual,
      tapped: visual.primary ?? undefined,
      place: messages - 1
    };
  });
}
