import type { IStartRaidSession } from "@/components/core/StartRaidButton/StartRaidButton.types";

/** Only a signed-in leader starts a raid; a player who is not signed in gets no button. */
export function canStartRaid(session: IStartRaidSession | undefined): boolean {
  if (session === undefined) {
    return false;
  }

  return session.signedIn && session.isLeader;
}
