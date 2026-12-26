/** Blank text counts as nothing written, so no empty line or link is shown. */
export function optionalText(value: string | null | undefined): string | null {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  return value;
}

/** "March 2026": the month and year a community started raiding. */
export function formatSince(since: string): string {
  return new Date(since).toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric"
  });
}

/** The first ten characters of a raid's start are its calendar day. */
export function dayOf(startsAt: string): string {
  return startsAt.slice(0, 10);
}
