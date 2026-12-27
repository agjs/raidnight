import {
  PAGE_META,
  PREVIEW_IMAGE,
  SITE_META,
  SITE_NAME,
} from "./page-meta.constants";
import { type IPageMeta } from "./page-meta.types";

/*
 * The link preview of a page. Pure. Apps that show a pasted link (Discord) do not run JavaScript, so the tags
 * are written into the HTML the server sends, with absolute addresses on the site's public address.
 */
export function pageMetaOf(pathname: string): IPageMeta {
  return PAGE_META[pathname.replace(/\/+$/, "")] ?? SITE_META;
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function tag(key: "property" | "name", name: string, content: string): string {
  return `<meta ${key}="${name}" content="${escapeHtml(content)}" />`;
}

/** The tags for one page. `siteUrl` is the public address, with or without a slash at its end. */
export function metaTags(pathname: string, siteUrl: string): string[] {
  const meta = pageMetaOf(pathname);
  const site = siteUrl.replace(/\/+$/, "");
  const image = `${site}/${PREVIEW_IMAGE}`;

  return [
    tag("name", "description", meta.description),
    tag("property", "og:type", "website"),
    tag("property", "og:site_name", SITE_NAME),
    tag("property", "og:title", meta.title),
    tag("property", "og:description", meta.description),
    tag("property", "og:url", `${site}${pathname}`),
    tag("property", "og:image", image),
    tag("name", "twitter:card", "summary_large_image"),
    tag("name", "twitter:title", meta.title),
    tag("name", "twitter:description", meta.description),
    tag("name", "twitter:image", image),
  ];
}

/** The web app's HTML with the page's own title and its preview tags in the head. */
export function withPageMeta(
  html: string,
  pathname: string,
  siteUrl: string
): string {
  const title = escapeHtml(pageMetaOf(pathname).title);
  const tags = metaTags(pathname, siteUrl)
    .map((line) => `    ${line}\n`)
    .join("");

  return html
    .replace(/<title>[^<]*<\/title>/, () => `<title>${title}</title>`)
    .replace(/[ \t]*<\/head>/, () => `${tags}  </head>`);
}
