import { COPY } from "@/features/you/components/BattlenetLink/BattlenetLink.constants";

/**
 * The words said once after the Battle.net sign-in comes back: what was verified, and what was not on the account.
 */
export function linkOutcomeMessage(
  outcome: string,
  verified: number,
  missing: number
): string {
  if (outcome === "linked") {
    if (verified > 0) {
      const noun = verified === 1 ? COPY.character : COPY.characters;
      const missingPart =
        missing > 0 ? `; ${String(missing)} ${COPY.missingPrefix}` : "";

      return `${COPY.verifiedPrefix} ${String(verified)} ${noun}${missingPart}.`;
    }

    return COPY.notOnAccount;
  }

  if (outcome === "taken") {
    return COPY.taken;
  }

  if (outcome === "cancelled") {
    return COPY.cancelled;
  }

  return COPY.failed;
}

/** Back to Battle.net's sign-in, which returns to this page. */
export function battlenetLoginHref(pathname: string): string {
  return `/api/auth/battlenet/login?back=${encodeURIComponent(pathname)}`;
}
