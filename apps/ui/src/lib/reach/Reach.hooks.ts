import { useEffect } from "react";

import { reconnectUrl } from "@/lib/auth/Auth.urls";
import { RECONNECT_FLAG } from "@/lib/reach/Reach.constants";
import { useMyReach } from "@/lib/reach/Reach.queries";
import { shouldReconnect } from "@/lib/reach/Reach.utils";
import { useSession } from "@/lib/session/Session.queries";

/** The signed-in player's reach; nobody is asked about while signed out. */
export function useReach() {
  const { data: session } = useSession();
  const { data } = useMyReach(session?.signedIn === true);

  return data;
}

function alreadySent(): boolean {
  try {
    return window.sessionStorage.getItem(RECONNECT_FLAG) !== null;
  } catch {
    // no session storage: without a way to remember, never send by itself
    return true;
  }
}

/**
 * A member who signed in before sign-in added players to the Raid Night server is sent through Discord once, by
 * the site itself, and comes back to the page they were on. Once per browser session here; the server also keeps
 * the try, so another device does not send them again, and a "no" on Discord ends it for good. Called once, at
 * the top of the app, so it holds on every page.
 */
export function useReconnectOnce(): void {
  const reach = useReach();

  useEffect(() => {
    if (!shouldReconnect(reach, alreadySent())) {
      return;
    }

    window.sessionStorage.setItem(RECONNECT_FLAG, "1");
    window.location.replace(reconnectUrl(window.location.pathname));
  }, [reach]);
}
