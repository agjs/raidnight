import { COPY } from "@/features/you/components/ProfileEditForm/ProfileEditForm.constants";

/** "pick up to 2 · 1 chosen" for the professions caption. */
export function professionsCaption(limit: number, chosen: number): string {
  return `${COPY.pickPrefix} ${String(limit)} · ${String(chosen)} ${COPY.chosen}`;
}

export function savedToast(adding: boolean, firstName: string): string {
  if (adding) {
    return `${firstName} ${COPY.added}`;
  }

  return COPY.saved;
}

export function coverSrc(key: string): string {
  return `/cover-${encodeURIComponent(key)}.jpg`;
}

/** The cover a new profile starts with: the one it has, else the first one offered. */
export function startingCover(
  profileCover: string | null | undefined,
  firstCoverKey: string | undefined
): string {
  if (profileCover !== null && profileCover !== undefined) {
    return profileCover;
  }

  return firstCoverKey ?? "";
}
