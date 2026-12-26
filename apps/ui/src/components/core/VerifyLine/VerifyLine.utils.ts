import { SHELL_COPY } from "@/components/core/AppShell/AppShell.constants";

/**
 * The words said once after the Battle.net sign-in comes back: what was verified, what was not on the account, and
 * that the server is now reading the gear of the verified characters.
 */
export function verifyOutcomeMessage(
  outcome: string,
  verified: number,
  missing: number
): string {
  if (outcome === "linked") {
    if (verified > 0) {
      const noun =
        verified === 1 ? SHELL_COPY.character : SHELL_COPY.characters;
      const missingPart =
        missing > 0 ? `; ${String(missing)} ${SHELL_COPY.missingPrefix}` : "";

      return `${SHELL_COPY.verifiedPrefix} ${String(verified)} ${noun}${missingPart}. ${SHELL_COPY.readingGear}`;
    }

    return SHELL_COPY.notOnAccount;
  }

  if (outcome === "taken") {
    return SHELL_COPY.taken;
  }

  if (outcome === "cancelled") {
    return SHELL_COPY.cancelled;
  }

  return SHELL_COPY.failed;
}
