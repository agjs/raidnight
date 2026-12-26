import { lastSlug } from "@/lib/community/community";

import { useAccountSession } from "@/hooks/useAccount.hooks";

import type { IOuterShellView } from "@/components/core/OuterShell/OuterShell.types";
import { homeOfCommunities } from "@/components/core/OuterShell/OuterShell.utils";

/** The outer frame's view of the account, or null while the session has not loaded. */
export function useOuterShellView(): IOuterShellView | null {
  const session = useAccountSession();

  if (!session) {
    return null;
  }

  return { home: homeOfCommunities(session.communities, lastSlug()) };
}
