import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

import {
  useAccountCharacter,
  useAccountSession
} from "@/hooks/useAccount.hooks";

/** What the top bar reads from the account: the session, and the player's character. */
export function useHudAccount() {
  return { session: useAccountSession(), character: useAccountCharacter() };
}

/**
 * On a phone the links of the top bar are one row that scrolls sideways: the link of the page that is open is
 * brought into view whenever the page changes. On a wide screen every link shows and nothing moves.
 */
export function useOpenTabInView() {
  const ref = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();

  useEffect(() => {
    const row = ref.current;
    const open = row?.querySelector<HTMLElement>("[aria-current='page']");

    if (!row || !open) {
      return;
    }

    const from = row.getBoundingClientRect();
    const tab = open.getBoundingClientRect();
    const middle =
      row.scrollLeft + tab.left - from.left - (from.width - tab.width) / 2;

    row.scrollTo({ left: Math.max(0, middle) });
  }, [pathname]);

  return ref;
}
