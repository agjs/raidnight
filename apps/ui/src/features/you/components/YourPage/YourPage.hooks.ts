import { useParams } from "react-router-dom";

import { useMyProfile, useSession } from "@/lib/session/Session.queries";

import { COPY } from "@/features/you/components/YourPage/YourPage.constants";
import type { IYourPageRoute } from "@/features/you/components/YourPage/YourPage.types";
import {
  partFrom,
  tabsFor
} from "@/features/you/components/YourPage/YourPage.utils";

/**
 * Which screen the address opens: the page with its part, the profile form, or the welcome screen. Null while the
 * session and the profile load.
 */
export function useYourPage(): IYourPageRoute | null {
  const { part } = useParams();
  const { data: session } = useSession();
  const { data: mine } = useMyProfile();

  if (!session || !mine) {
    return null;
  }

  const profile = mine.profile;

  if (profile === null) {
    return { kind: "welcome" };
  }

  if (part === "edit" || part === "new-character") {
    return { kind: "edit", mine, adding: part === "new-character" };
  }

  const community = session.community?.name ?? COPY.fallbackCommunity;

  return {
    kind: "page",
    view: {
      profile,
      communityName: session.community?.name,
      community,
      part: partFrom(part),
      tabs: tabsFor(partFrom(part))
    }
  };
}
