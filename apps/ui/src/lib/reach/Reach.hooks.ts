import { useEffect } from "react";

import { pageOf, reconnectUrl } from "@/lib/auth/Auth.urls";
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
 * the site itself, and comes back to the page they were on, query string included. Once per browser session here;
 * the server also keeps the try, so another device does not send them again, and a "no" on Discord ends it for
 * good. Never from a page where they are signing in or joining (see isJoining). Called once, at the top of the
 * app, so it holds on every page.
 */
export function useReconnectOnce(): void {
  const reach = useReach();
  const { data: session } = useSession();
  const isMemberHere = session !== undefined && session.community !== null;
  const isSettled =
    session?.signedIn === true && session.setupDone && !session.timesDue;

  useEffect(() => {
    const where = {
      pathname: window.location.pathname,
      isMemberHere,
      isSettled
    };

    if (!shouldReconnect(reach, alreadySent(), where)) {
      return;
    }

    window.sessionStorage.setItem(RECONNECT_FLAG, "1");
    window.location.replace(reconnectUrl(pageOf(window.location)));
  }, [reach, isMemberHere, isSettled]);
}
