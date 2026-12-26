import { useParams } from "react-router-dom";

import { usePlayers } from "@/lib/community/Community.queries";
import { permissionsOf } from "@/lib/community/permissions";
import { useMyProfile, useSession } from "@/lib/session/Session.queries";

import { playerPath } from "@/components/core/ProfilePage/ProfilePage.utils";

import type { IPlayerPageView } from "@/features/player/components/PlayerPage/PlayerPage.types";
import { profileAddress } from "@/features/player/components/PlayerPage/PlayerPage.utils";

/** One player's profile as the community sees it. Null while loading. */
export function usePlayerPage(): IPlayerPageView | null {
  const { who = "" } = useParams();
  const { data: players } = usePlayers();
  const { data: session } = useSession();
  const { data: mine } = useMyProfile();

  if (!players || !session) {
    return null;
  }

  const communityName = session.community?.name;
  const profile = players.find(
    (candidate) => playerPath(candidate) === profileAddress(who)
  );

  if (profile === undefined) {
    return { kind: "missing", communityName };
  }

  return {
    kind: "found",
    profile,
    communityName,
    isYou: mine?.profile?.characterId === profile.characterId,
    canLead: permissionsOf(session).lead
  };
}
