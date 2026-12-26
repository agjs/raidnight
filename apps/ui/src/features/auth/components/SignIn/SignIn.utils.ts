/** The methods endpoint says whether Discord sign-in is set up; anything else counts as not set up. */
export function hasDiscordMethod(value: unknown): boolean {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  if (!("discord" in value)) {
    return false;
  }

  return value.discord === true;
}

export function hasDevUsers(users: { length: number } | undefined): boolean {
  if (users === undefined) {
    return false;
  }

  return users.length > 0;
}
