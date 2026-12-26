import {
  COMMUNITY_NAME_MIN,
  COMMUNITY_NAME_MAX,
  RESERVED_WORDS,
} from "./community-name.constants";

const RESERVED_SLUGS = new Set<string>(RESERVED_WORDS);
// Letters and digits of any alphabet, spaces, and the few marks a guild name uses; no links, no symbols.
const ALLOWED_CHARACTERS_RE = /^[\p{L}\p{N}][\p{L}\p{N} '’&.-]*$/u;
const WEB_ADDRESS_RE = /(https?:|www\.|\.[a-z]{2,}\b)/i;
const TWO_LETTERS_RE = /\p{L}{2}/u;

type ICommunityNameResult =
  { ok: true; name: string } | { ok: false; error: string };

// The first rule the name breaks, in the words shown to the person typing it; null when it passes all of them.
function nameProblem(name: string): string | null {
  if (name.length < COMMUNITY_NAME_MIN) {
    return `the name needs at least ${COMMUNITY_NAME_MIN} characters`;
  }

  if (name.length > COMMUNITY_NAME_MAX) {
    return `the name is at most ${COMMUNITY_NAME_MAX} characters`;
  }

  if (!ALLOWED_CHARACTERS_RE.test(name)) {
    return "use letters, numbers, spaces and - ' & . only, starting with a letter or number";
  }

  if (WEB_ADDRESS_RE.test(name)) {
    return "a name cannot be a web address";
  }

  if (!TWO_LETTERS_RE.test(name)) {
    return "the name needs at least two letters";
  }

  if (isReservedSlug(slugOf(name))) {
    return "that name is reserved";
  }

  return null;
}

export function communityName(raw: string): ICommunityNameResult {
  const name = raw.replace(/\s+/g, " ").trim();
  const problem = nameProblem(name);

  return problem === null ? { ok: true, name } : { ok: false, error: problem };
}

function withoutAccents(text: string): string {
  return text.normalize("NFKD").replace(/[\u0300-\u036F]/g, "");
}

/** The address part made from a name: lower case, words joined by "-". Falls back to "community" for names with no Latin letters. */
export function slugOf(name: string): string {
  const slug = withoutAccents(name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
    .replace(/-+$/, "");

  return slug.length >= 3 ? slug : "community";
}

export function isReservedSlug(slug: string): boolean {
  return RESERVED_SLUGS.has(slug);
}
