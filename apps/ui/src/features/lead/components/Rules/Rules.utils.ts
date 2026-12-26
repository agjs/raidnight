import {
  COPY,
  DATE_FORMAT,
  DATE_LOCALE
} from "@/features/lead/components/Rules/Rules.constants";

/** "Last changed" date as the page writes it, e.g. 5 March 2026. */
export function formatChangedDate(updatedAt: string): string {
  return new Date(updatedAt).toLocaleDateString(DATE_LOCALE, DATE_FORMAT);
}

export function changedTextOf(updatedAt: string | null): string | null {
  if (updatedAt === null) {
    return null;
  }

  return `${COPY.lastChanged} ${formatChangedDate(updatedAt)}`;
}

/** Error text as a sentence: capitalised, with a full stop. */
export function sentenceOf(message: string): string {
  return `${message.charAt(0).toUpperCase() + message.slice(1)}.`;
}

export function emptyLineOf(isAdmin: boolean, communityName: string): string {
  if (isAdmin) {
    return `${COPY.emptyAdminLead}${communityName}${COPY.emptyAdminTail}`;
  }

  return `${communityName}${COPY.emptyMemberTail}`;
}
