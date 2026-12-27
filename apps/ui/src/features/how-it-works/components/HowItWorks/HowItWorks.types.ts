import type { IconName } from "@/components/ui/Icon/index";

/** A run of words in a bot message; the bot writes names and roles in bold. */
export interface IHowMessagePart {
  text: string;
  strong: boolean;
}

/** A small painting beside a moment: the picture and how wide it is drawn. */
export interface IHowArt {
  kind: "art";
  src: string;
  size: "step" | "emblem";
}

/** A message from the bot, as it reads in Discord, with the labels of its buttons. */
export interface IHowMessage {
  kind: "message";
  /** When it came, as Discord says it beside the name. */
  time: string;
  lines: readonly (readonly IHowMessagePart[])[];
  buttons: readonly string[];
  /** The button Discord shows as the main answer, or null when the message has none. */
  primary: string | null;
}

export type HowVisual = IHowArt | IHowMessage;

/** One moment of a raid week: a heading, one sentence, and the thing that shows it. */
export interface IHowMoment {
  /** Where the moment happens: most of the week is in Discord. */
  where: "discord" | "site";
  title: string;
  text: string;
  visual: HowVisual;
}

/** One of the few things done on the site, told beside the conversation at the point in the week it happens. */
export interface IHowNoteEntry {
  kind: "note";
  title: string;
  text: string;
  art: IHowArt;
  /** Which of the notes it is, counted from 0: it decides the gutter and the height it sits at on a wide screen. */
  place: number;
}

/** One message from the bot in the conversation, under the day it comes on. */
export interface IHowMessageEntry {
  kind: "message";
  title: string;
  text: string;
  /** The day the message comes on, as a chat writes it between two days: "Monday". */
  day: string;
  /** The hour beside the bot's name: "08:00". */
  clock: string;
  message: IHowMessage;
  /** The answer the player gave, when the message is shown answered. */
  tapped: string | undefined;
  /** Which of the messages it is, counted from 0: it decides its row on a wide screen. */
  place: number;
}

export type HowEntry = IHowNoteEntry | IHowMessageEntry;

export interface IHowFact {
  icon: IconName;
  text: string;
}

/** The last thing on the page: where the reader goes next. */
export interface IHowNextStep {
  label: string;
  note: string | null;
  /** A page of this router (`to`) or a page load into the player's community (`href`). */
  to: string | null;
  href: string | null;
}

export interface IHowItWorksView {
  /** The week as one conversation: the bot's messages in order, and the notes between them. */
  entries: readonly HowEntry[];
  facts: readonly IHowFact[];
  next: IHowNextStep;
}

export interface IHowItWorksViewProps {
  view: IHowItWorksView;
}
