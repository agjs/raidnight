import type { ICalendarRaid } from "@/lib/calendar/Calendar.types";
import { usePlayers } from "@/lib/community/Community.queries";
import { useSession } from "@/lib/session/Session.queries";

import {
  COPY,
  SMALLEST_RAID
} from "@/features/raid/components/GettingStarted/GettingStarted.constants";
import type {
  IGettingStartedProps,
  IGettingStartedView
} from "@/features/raid/components/GettingStarted/GettingStarted.types";
import {
  describePlayers,
  inviteMeterWidth,
  organizeHref,
  planText
} from "@/features/raid/components/GettingStarted/GettingStarted.utils";

/**
 * The view, or null when the panel is not for this viewer or is no longer needed.
 */
export function useGettingStarted({
  raids,
  played
}: IGettingStartedProps): IGettingStartedView | null {
  const { data: session } = useSession();
  const { data: players } = usePlayers();
  const isLeaderHere = session?.signedIn === true && session.isLeader;
  const isConfirmed = raids.some((r) => r.raid.status === "confirmed");

  if (!isLeaderHere || players === undefined || played || isConfirmed) {
    return null;
  }

  const proposed: ICalendarRaid | undefined = raids[0];
  const playerCount = players.length;
  const community = session.community?.name ?? COPY.fallbackCommunity;
  const isEnough = playerCount >= SMALLEST_RAID;

  return {
    heading: `${COPY.headingPrefix} ${community} ${COPY.headingSuffix}`,
    invite: {
      title: COPY.inviteTitle,
      text: describePlayers(playerCount),
      done: isEnough,
      meterWidth: isEnough ? null : inviteMeterWidth(playerCount)
    },
    plan: {
      title: COPY.planTitle,
      text: planText(proposed?.raid.name ?? null),
      done: proposed !== undefined,
      meterWidth: null,
      showStartRaid: proposed === undefined
    },
    confirm:
      proposed === undefined
        ? null
        : {
            title: COPY.confirmTitle,
            text: COPY.confirmText,
            done: false,
            meterWidth: null,
            organizeHref: organizeHref(proposed.raid.id)
          }
  };
}
