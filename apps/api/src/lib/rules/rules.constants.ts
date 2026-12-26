/*
 * A community's rules: a small rich-text document, kept as the editor's own tree so nothing is ever rendered
 * from stored HTML. Only paragraphs, bullet and numbered lists and bold or italic text are kept; anything else in what a
 * client sends is dropped. Pure.
 */
export const RULES_MAX_CHARS = 6000;

export const MAX_DEPTH = 4;
