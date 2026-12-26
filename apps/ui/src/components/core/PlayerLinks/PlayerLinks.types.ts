export interface IPlayerLinksProps {
  names: string[];
}

/** One name in the sentence and the words that come before it. */
export interface IPlayerLinkPart {
  name: string;
  separator: string;
}
