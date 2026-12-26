import { useSession } from "@/lib/session/Session.queries";

import { COPY } from "@/features/raid/components/NoRaidYet/NoRaidYet.constants";
import type { INoRaidYetView } from "@/features/raid/components/NoRaidYet/NoRaidYet.types";

export function useNoRaidYet(): INoRaidYetView {
  const { data: session } = useSession();
  const isLeader = session?.signedIn === true && session.isLeader;

  return { message: isLeader ? COPY.leaderMessage : COPY.playerMessage };
}
