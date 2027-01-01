import { type IRichTextLimits } from "./rich-text.types";

/*
 * A small rich-text document, kept as the editor's own tree so nothing is ever rendered from stored HTML. Only
 * paragraphs, bullet and numbered lists and bold or italic text are kept; anything else in what a client sends is
 * dropped. Every text a person can format goes through here. Pure.
 */
export const MAX_DEPTH = 4;

/*
 * `nodes` counts every block, piece of text and mark a client sends, before anything is read from it: text with no
 * letters in it (thousands of empty lines) has no length, and would pass a limit on characters alone.
 */
export const RULES_LIMITS: IRichTextLimits = {
  name: "the rules",
  chars: 6000,
  nodes: 3000,
};

export const ABOUT_LIMITS: IRichTextLimits = {
  name: "the description",
  chars: 2000,
  nodes: 600,
};

export const APPLICATION_LIMITS: IRichTextLimits = {
  name: "your message",
  chars: 1000,
  nodes: 300,
};
