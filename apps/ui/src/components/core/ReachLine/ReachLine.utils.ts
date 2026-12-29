import { reconnectUrl } from "@/lib/auth/Auth.urls";
import { DISCORD_DM_HELP, REACH_COPY } from "@/lib/reach/Reach.constants";
import type { IReachNotice } from "@/lib/reach/Reach.types";

import type { IReachLineView } from "@/components/core/ReachLine/ReachLine.types";

/** The notice with its button: Discord's sign-in again, back to this page, or Discord's own help page. */
export function reachLineView(
  notice: IReachNotice | null,
  pathname: string
): IReachLineView | null {
  if (notice === null) {
    return null;
  }

  if (notice.action === "reconnect") {
    return {
      text: notice.text,
      action: {
        kind: "reconnect",
        label: REACH_COPY.reconnect,
        href: reconnectUrl(pathname)
      }
    };
  }

  if (notice.action === "help") {
    return {
      text: notice.text,
      action: { kind: "help", label: REACH_COPY.help, href: DISCORD_DM_HELP }
    };
  }

  return { text: notice.text, action: null };
}
