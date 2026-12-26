import { useCallback, useState, useSyncExternalStore } from "react";
import type { MouseEvent } from "react";

import type { ILeaving } from "@/lib/leaving/Leaving.types";
import {
  browserPage,
  createLeaving,
  opensInThisTab
} from "@/lib/leaving/Leaving.utils";

function notLeaving(): boolean {
  return false;
}

/**
 * For a control that leaves the site (Battle.net, Discord) or loads another page of ours: `leaving` turns true on the
 * first click and stays so until the browser has gone, and comes back to false if the page is shown again from the
 * back-forward cache.
 */
export function useLeaving(): ILeaving {
  const [store] = useState(() => createLeaving(browserPage()));
  const leaving = useSyncExternalStore(
    store.subscribe,
    store.isLeaving,
    notLeaving
  );

  const onLinkClick = useCallback(
    (event: MouseEvent<HTMLAnchorElement>) => {
      if (store.isLeaving()) {
        event.preventDefault();

        return;
      }

      if (opensInThisTab(event)) {
        store.start();
      }
    },
    [store]
  );

  return { leaving, leave: store.leave, onLinkClick };
}
