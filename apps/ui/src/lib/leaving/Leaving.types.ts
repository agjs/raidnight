import type { MouseEvent } from "react";

/** What leaving the page needs from the browser. Both are asked for late, so nothing touches `window` on the server. */
export interface ILeavingPage {
  /** Opens another address in this tab. */
  go: (href: string) => void;
  /** Where `pageshow` is heard: the window. */
  events: () => Pick<EventTarget, "addEventListener" | "removeEventListener">;
}

/** One page's "the browser is on its way somewhere else" flag, kept outside React so it can be tested alone. */
export interface ILeavingStore {
  isLeaving: () => boolean;
  /** Marks the page as leaving. False when it already was: the caller then does nothing. */
  start: () => boolean;
  /** Goes to the address once; a second call while leaving does nothing. */
  leave: (href: string) => void;
  subscribe: (listener: () => void) => () => void;
}

/** What a control that leaves the site shows and does. */
export interface ILeaving {
  /** The browser is on its way: show the spinner, take no second click. */
  leaving: boolean;
  /** For a button: go to the address, once. */
  leave: (href: string) => void;
  /** For a link, as its `onClick`: the first plain click goes through and marks it, any later one is stopped. */
  onLinkClick: (event: MouseEvent<HTMLAnchorElement>) => void;
}
