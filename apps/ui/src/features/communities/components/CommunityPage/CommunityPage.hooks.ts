import { useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";

import { communityPath } from "@/lib/community/community";
import { permissionsOf } from "@/lib/community/permissions";
import { classOf } from "@/lib/game/Game.utils";
import { classColour } from "@/lib/game/classes";
import { useSession } from "@/lib/session/Session.queries";

import { useToast } from "@/components/ui/Toast/index";

import { useCommunity } from "@/features/communities/Communities.queries";
import type { ICommunityPageBody } from "@/features/communities/Communities.types";
import {
  COMMUNITY_PAGE_COPY,
  HOME_LINK,
  LIST_LINK
} from "@/features/communities/components/CommunityPage/CommunityPage.constants";
import type { ICommunityPageView } from "@/features/communities/components/CommunityPage/CommunityPage.types";
import {
  actionOf,
  factsLineOf,
  opensApplying,
  optionalText
} from "@/features/communities/components/CommunityPage/CommunityPage.utils";

/** Whether the application is open. Closing it also takes it out of the address, so a refresh does not reopen it. */
function useApplying() {
  const [params, setParams] = useSearchParams();
  const [isOpen, setIsOpen] = useState(() => opensApplying(params));

  return {
    isOpen,
    onOpen: () => {
      setIsOpen(true);
    },
    onClose: () => {
      setIsOpen(false);
      setParams({}, { replace: true });
    }
  };
}

function contactOf(contact: ICommunityPageBody["contact"]) {
  return contact === null
    ? null
    : { name: contact.name, colour: classColour(classOf(contact.cls)) };
}

/** One community's page. Null while loading. */
export function useCommunityPage(): ICommunityPageView | null {
  const { slug = "" } = useParams();
  const { data: community, isError } = useCommunity(slug);
  const { data: session } = useSession();
  const applying = useApplying();
  const toast = useToast();

  if (session === undefined) {
    return null;
  }

  const isSignedIn = session.signedIn;

  if (isError) {
    return { kind: "missing", back: isSignedIn ? LIST_LINK : HOME_LINK };
  }

  if (community === undefined) {
    return null;
  }

  const isInside = isSignedIn && session.community?.slug === slug;
  const can = permissionsOf(isInside ? session : null);
  const isMember = community.you === "member";

  return {
    kind: "found",
    community,
    factsLine: factsLineOf(community),
    back: isSignedIn ? LIST_LINK : null,
    action: actionOf(community, isSignedIn, applying.onOpen),
    discordUrl: optionalText(community.discordUrl),
    contact: isMember ? null : contactOf(community.contact),
    aboutDoc: community.aboutDoc,
    settingsPath: can.settings
      ? communityPath(community.slug, "/settings")
      : null,
    lookingForPath: can.plan
      ? communityPath(community.slug, "/looking-for")
      : null,
    // a member shares the page; a visitor already has its link
    onCopyLink: isMember
      ? () => {
          void navigator.clipboard
            .writeText(`${window.location.origin}${window.location.pathname}`)
            .then(
              () => {
                toast(COMMUNITY_PAGE_COPY.linkCopied);
              },
              () => {
                toast(COMMUNITY_PAGE_COPY.linkNotCopied);
              }
            );
        }
      : null,
    gameInvite: isMember ? optionalText(community.gameInvite) : null,
    showPlayers: isInside,
    applying: applying.isOpen && isSignedIn && !isMember,
    onCloseApply: applying.onClose
  };
}
