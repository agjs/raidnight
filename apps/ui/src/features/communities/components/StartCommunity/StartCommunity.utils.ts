import { MIN_NAME_LENGTH } from "@/features/communities/components/StartCommunity/StartCommunity.constants";

/** Runs of spaces count as one, and the ends are trimmed. */
export function cleanName(name: string): string {
  return name.replace(/\s+/g, " ").trim();
}

/** The community's address: its name with accents removed, lower-cased, and words joined by dashes. */
export function slugOf(clean: string): string {
  return clean
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function isNameLongEnough(clean: string): boolean {
  return clean.length >= MIN_NAME_LENGTH;
}
