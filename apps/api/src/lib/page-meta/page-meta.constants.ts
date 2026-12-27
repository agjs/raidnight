import { type IPageMeta } from "./page-meta.types";

export const SITE_NAME = "Raid Night";

/** The painting shown with a pasted link: a file of the web app's public folder. */
export const PREVIEW_IMAGE = "landing-raiders.jpg";

/** What a link to any page shows, unless the page has its own entry below. */
export const SITE_META: IPageMeta = {
  title: "Raid Night",
  description:
    "Raid planning around real life. Say when you are free and keep killing raid bosses, with no fixed raid nights.",
};

/** Pages with their own preview, by path. */
export const PAGE_META: Readonly<Record<string, IPageMeta>> = {
  "/how-it-works": {
    title: "How Raid Night works",
    description:
      "One raid week, start to finish: the bot asks in Discord, you tap an answer, and the site shows the detail.",
  },
};
