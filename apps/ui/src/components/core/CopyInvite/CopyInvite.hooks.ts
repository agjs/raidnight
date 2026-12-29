import { useInviteLink } from "@/lib/community/Community.queries";
import { useSession } from "@/lib/session/Session.queries";

import {
  COPY_INVITE_MESSAGES,
  COPY_RAID_LINK
} from "@/components/core/CopyInvite/CopyInvite.constants";
import { raidLinkOf } from "@/components/core/CopyInvite/CopyInvite.utils";
import { useToast } from "@/components/ui/Toast/index";

interface ICopyInviteView {
  visible: boolean;
  copy: () => void;
}

function useCopyToClipboard(messages: { copied: string; failed: string }) {
  const toast = useToast();

  return (text: string): void => {
    void navigator.clipboard.writeText(text).then(
      () => {
        toast(messages.copied);
      },
      () => {
        toast(messages.failed);
      }
    );
  };
}

/** Only admins are shown the community's invite link; for everyone else the button does not exist. */
export function useCopyInvite(): ICopyInviteView {
  const { data: session } = useSession();
  const admin = session?.signedIn === true && session.role === "admin";
  const { data: invite } = useInviteLink(admin);
  const copyText = useCopyToClipboard(COPY_INVITE_MESSAGES);
  const url = invite?.url;

  const copy = (): void => {
    if (url !== undefined) {
      copyText(url);
    }
  };

  return { visible: admin && url !== undefined, copy };
}

/**
 * A raid's own link, for every member of its community: while the raid is open the link is the invitation, so
 * whoever opens it joins the community and lands on the raid.
 */
export function useCopyRaidLink(raidId: string): ICopyInviteView {
  const { data: session } = useSession();
  const copyText = useCopyToClipboard(COPY_RAID_LINK);
  const slug = session?.community?.slug;

  const copy = (): void => {
    if (slug !== undefined) {
      copyText(raidLinkOf(window.location.origin, slug, raidId));
    }
  };

  return { visible: slug !== undefined, copy };
}
