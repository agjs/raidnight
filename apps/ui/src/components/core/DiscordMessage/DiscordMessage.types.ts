import type { ReactNode } from "react";

export interface IDiscordMessageProps {
  /** The bot's words, as it writes them. */
  children: ReactNode;
  /** The labels of the buttons under the message, in order. */
  buttons: readonly string[];
  /** The label of the button that is the main answer, when the message has one. */
  primary?: string;
  /** When the message came, as Discord says it beside the name: "Mon 08:00". */
  time?: string;
  /** The label of the button the player has tapped, when the message is shown answered: it is ticked, the rest fade. */
  tapped?: string;
}

export interface IDiscordMessageButtonView {
  label: string;
  variant: "primary" | "steel";
  /** The answer that was given. */
  tapped: boolean;
  /** An answer that was not given, on a message that has one. */
  faded: boolean;
}

export interface IDiscordMessageView {
  buttons: IDiscordMessageButtonView[];
}
