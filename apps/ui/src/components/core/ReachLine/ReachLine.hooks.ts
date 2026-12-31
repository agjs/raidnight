import { pageOf } from "@/lib/auth/Auth.urls";
import { useReach } from "@/lib/reach/Reach.hooks";
import { reachNotice } from "@/lib/reach/Reach.utils";

import type { IReachLineView } from "@/components/core/ReachLine/ReachLine.types";
import { reachLineView } from "@/components/core/ReachLine/ReachLine.utils";

/** The line for a player the bot cannot reach; null when there is nothing to say. */
export function useReachLine(): IReachLineView | null {
  return reachLineView(reachNotice(useReach()), pageOf(window.location));
}
