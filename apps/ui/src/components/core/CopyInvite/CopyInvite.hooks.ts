import { useInviteLink } from "@/lib/community/Community.queries";
import { useSession } from "@/lib/session/Session.queries";

import { COPY_INVITE_MESSAGES } from "@/components/core/CopyInvite/CopyInvite.constants";
import { inviteUrlFor } from "@/components/core/CopyInvite/CopyInvite.utils";
import { useToast } from "@/components/ui/Toast/index";

interface ICopyInviteView {
  visible: boolean;
  copy: () => void;
}

/**
 * Only admins are shown the link; for everyone else the button does not exist. With a raid, the link copied is the
 * same invite with that raid attached.
 */
export function useCopyInvite(raidId?: string): ICopyInviteView {
  const { data: session } = useSession();
  const admin = session?.signedIn === true && session.role === "admin";
  const { data: invite } = useInviteLink(admin);
  const toast = useToast();
  const url = inviteUrlFor(invite?.url, raidId);

  const copy = (): void => {
    if (url === undefined) {
      return;
    }

    void navigator.clipboard.writeText(url).then(
      () => {
        toast(COPY_INVITE_MESSAGES.copied);
      },
      () => {
        toast(COPY_INVITE_MESSAGES.failed);
      }
    );
  };

  return { visible: admin && url !== undefined, copy };
}
