import {
  useAccountCharacter,
  useAccountSession
} from "@/hooks/useAccount.hooks";

import {
  homeOfSession,
  meLinkOf
} from "@/components/core/AppShell/AppShell.utils";
import type { IYouMenuView } from "@/components/core/YouMenu/YouMenu.types";

/** What the page reads from the account; null until the player has a community and a named character. */
export function useYouMenu(): IYouMenuView | null {
  const session = useAccountSession();
  const character = useAccountCharacter();

  if (!session) {
    return null;
  }

  const home = homeOfSession(session);
  const me = meLinkOf(home, true, character);

  if (home === null || me === null) {
    return null;
  }

  return { home, me, communities: session.communities };
}
