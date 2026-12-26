import { useToast } from "@/components/ui/Toast/index";

import { GAME_INVITE_COPY } from "@/features/communities/components/GameInvite/GameInvite.constants";
import type { IGameInviteView } from "@/features/communities/components/GameInvite/GameInvite.types";
import {
  copyButtonVariant,
  isInviteLink
} from "@/features/communities/components/GameInvite/GameInvite.utils";

export function useGameInvite(value: string): IGameInviteView {
  const toast = useToast();
  const isLink = isInviteLink(value);

  const onCopy = () => {
    void navigator.clipboard.writeText(value).then(
      () => {
        toast(GAME_INVITE_COPY.copied);
      },
      () => {
        toast(GAME_INVITE_COPY.copyFailed);
      }
    );
  };

  return {
    value,
    isLink,
    copyVariant: copyButtonVariant(isLink),
    onCopy
  };
}
