import {
  COPY,
  SMALLEST_RAID
} from "@/features/raid/components/GettingStarted/GettingStarted.constants";

/** "3 players so far. The smallest raid takes 10." */
export function describePlayers(count: number): string {
  const noun = count === 1 ? COPY.onePlayer : COPY.manyPlayers;

  return `${String(count)} ${noun} ${COPY.soFar} ${String(SMALLEST_RAID)}.`;
}

/** How far the invite bar is filled, as a CSS width; a full bar once the smallest raid can be filled. */
export function inviteMeterWidth(count: number): string {
  const share = Math.min(1, count / SMALLEST_RAID);

  return `${String(Math.round(share * 100))}%`;
}

export function planText(proposedName: string | null): string {
  if (proposedName === null) {
    return COPY.planPrompt;
  }

  return `${proposedName} ${COPY.proposedSuffix}`;
}

export function organizeHref(raidId: string): string {
  return `/organize?raid=${encodeURIComponent(raidId)}`;
}
