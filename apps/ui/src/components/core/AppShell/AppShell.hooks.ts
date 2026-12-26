import { useEffect } from "react";

import { rememberSlug } from "@/lib/community/community";

import { isFilled } from "@/components/core/AppShell/AppShell.utils";

/** Remembers the community the player is in, so the list of communities can open it next time. */
export function useRememberCommunity(slug: string | null | undefined): void {
  useEffect(() => {
    if (isFilled(slug)) {
      rememberSlug(slug);
    }
  }, [slug]);
}
