import { useState } from "react";

import { useInviteLink } from "@/lib/community/Community.queries";

import { useToast } from "@/components/ui/Toast/index";

import { useReplaceInviteLinkMutation } from "@/features/lead/Lead.roster.mutations";
import type { InviteExpiry } from "@/features/lead/Lead.types";
import { COPY } from "@/features/lead/components/SettingsInviteLink/SettingsInviteLink.constants";
import type { ISettingsInviteLinkView } from "@/features/lead/components/SettingsInviteLink/SettingsInviteLink.types";
import {
  buildExpiryOptions,
  describeExpiry
} from "@/features/lead/components/SettingsInviteLink/SettingsInviteLink.utils";

/** The invite link and its replace drawer; undefined until the link has loaded. */
export function useSettingsInviteLink(): ISettingsInviteLinkView | undefined {
  const { data: invite } = useInviteLink(true);
  const replace = useReplaceInviteLinkMutation();
  const toast = useToast();
  const [expiry, setExpiry] = useState<InviteExpiry>("30d");
  const [replacing, setReplacing] = useState(false);

  if (invite === undefined) {
    return undefined;
  }

  const onCopy = () => {
    void navigator.clipboard.writeText(invite.url).then(
      () => {
        toast(COPY.linkCopied);
      },
      () => {
        toast(COPY.copyFailed);
      }
    );
  };

  const onOpenReplace = () => {
    setReplacing(true);
  };

  const onKeepLink = () => {
    setReplacing(false);
  };

  const onReplace = () => {
    replace.mutate([expiry], {
      onSuccess: () => {
        setReplacing(false);
        toast(COPY.newReady);
      },
      onError: (err) => {
        toast(err.message);
      }
    });
  };

  return {
    url: invite.url,
    expiryText: describeExpiry(invite.expiresAt),
    onOpenReplace,
    onCopy,
    replaceDialog: replacing
      ? {
          options: buildExpiryOptions(expiry, setExpiry),
          isPending: replace.isPending,
          onReplace,
          onKeep: onKeepLink,
          onClose: onKeepLink
        }
      : undefined
  };
}
