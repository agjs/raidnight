import { randomBytes } from "node:crypto";
import { JOIN_MESSAGE_MAX } from "./communities.constants";
import { type CommunityRow, type PublicState } from "./communities.types";
import { isReservedSlug } from "../../lib/community-name/community-name";
import { plainTextOf, richTextOf } from "../../lib/rich-text/rich-text";
import { type IRichTextDoc } from "../../lib/rich-text/rich-text.types";
import { env } from "../../config/env";

export const newInviteCode = () => randomBytes(16).toString("base64url");

export const inviteUrl = (code: string) =>
  `${env.PUBLIC_URL.replace(/\/+$/, "")}/join/${code}`;

export function inviteView(community: {
  inviteCode: string;
  inviteExpiresAt: Date | null;
}) {
  return {
    code: community.inviteCode,
    url: inviteUrl(community.inviteCode),
    expiresAt: community.inviteExpiresAt?.toISOString() ?? null,
  };
}

const DISCORD_INVITE_PATTERN =
  /^https:\/\/(discord\.gg|discord\.com\/invite)\/[A-Za-z0-9-]{2,32}$/;

const BLIZZARD_INVITE_PATTERN =
  /^https:\/\/([a-z0-9-]+\.)*(blizzard\.com|battle\.net|worldofwarcraft\.com)\/[\w\-./?=&%]{1,200}$/i;

const GAME_INVITE_CODE_PATTERN = /^[A-Za-z0-9-]{4,40}$/;

/** A Discord invite address, or null. Only Discord's own invite addresses are accepted. */
export function discordInvite(
  raw: string | null | undefined
): { ok: true; url: string | null } | { ok: false; error: string } {
  const url = (raw ?? "").trim();

  if (url === "") {
    return { ok: true, url: null };
  }

  if (!DISCORD_INVITE_PATTERN.test(url)) {
    return {
      ok: false,
      error: "use a Discord invite link, like https://discord.gg/abc123",
    };
  }

  return { ok: true, url };
}

/** The invite to the in-game community: a Blizzard invite link, or the short code the game shows. */
export function gameInvite(
  raw: string | null | undefined
): { ok: true; value: string | null } | { ok: false; error: string } {
  const value = (raw ?? "").trim();

  if (value === "") {
    return { ok: true, value: null };
  }

  if (
    BLIZZARD_INVITE_PATTERN.test(value) ||
    GAME_INVITE_CODE_PATTERN.test(value)
  ) {
    return { ok: true, value };
  }

  return {
    ok: false,
    error: "paste the invite link the game gives you, or its invite code",
  };
}

/** Whether everyone can see a community: its admin asked for it and the platform's owner approved it. */
export function publicStateOf(community: {
  listed: boolean;
  publicApprovedAt: Date | null;
  publicDeclinedAt: Date | null;
}): PublicState {
  if (!community.listed) {
    return "private";
  }

  if (community.publicApprovedAt) {
    return "public";
  }

  return community.publicDeclinedAt ? "declined" : "waiting";
}

export const isPublic = (community: CommunityRow) =>
  publicStateOf(community) === "public";

/** Whether a name is already used by an open (not closed) community. Names are compared without case. */
export function nameIsTaken(
  openOrClosed: readonly { name: string; closedAt: Date | null }[],
  name: string
): boolean {
  const wanted = name.toLowerCase();

  return openOrClosed.some(
    (community) =>
      !community.closedAt && community.name.toLowerCase() === wanted
  );
}

/** The first address of a name that no other community uses and no reserved word takes: `base`, then `base-2`, ... */
export function uniqueSlugOf(
  base: string,
  takenSlugs: ReadonlySet<string>,
  suffix = 1
): string {
  const slug = suffix === 1 ? base : `${base}-${suffix}`;

  return takenSlugs.has(slug) || isReservedSlug(slug)
    ? uniqueSlugOf(base, takenSlugs, suffix + 1)
    : slug;
}

/** A join request's note: one line, at most JOIN_MESSAGE_MAX characters, or null when empty. */
export function joinMessageOf(raw: string | null | undefined): string | null {
  const tidied = (raw ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, JOIN_MESSAGE_MAX);

  return tidied === "" ? null : tidied;
}

/*
 * The description with its formatting. `about` is its plain text; where the two differ, `about` was written without
 * the formatting and is the one that counts.
 */
export function aboutDocOf(
  community: Pick<CommunityRow, "about" | "aboutDoc">
): IRichTextDoc | null {
  const { about, aboutDoc } = community;

  return aboutDoc !== null && plainTextOf(aboutDoc) === about
    ? aboutDoc
    : richTextOf(about);
}

/*
 * A name a stranger chose for themself, as it may stand in a message the bot sends: without the characters Discord
 * reads as formatting, a mention or an address.
 */
export function plainName(name: string): string {
  const plain = name.replace(/[[\]()<>*_~`|\\@#:/]/g, "").trim();

  return plain === "" ? "Someone" : plain;
}
