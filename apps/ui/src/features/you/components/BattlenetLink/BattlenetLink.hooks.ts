import { COPY } from "@/features/you/components/BattlenetLink/BattlenetLink.constants";
import type {
  IBattlenetLinkProps,
  IBattlenetLinkView
} from "@/features/you/components/BattlenetLink/BattlenetLink.types";
import { battlenetLoginHref } from "@/features/you/components/BattlenetLink/BattlenetLink.utils";

/**
 * Proving the characters are yours: a second sign-in with Blizzard, done once. What Blizzard answered is said by the shell, on whatever page the player comes back to.
 */
export function useBattlenetLink({
  allVerified,
  any
}: IBattlenetLinkProps): IBattlenetLinkView {
  return {
    label: any ? COPY.checkAgain : COPY.verify,
    title: allVerified ? COPY.verifiedTitle : COPY.verifyTitle,
    onStart: () => {
      window.location.href = battlenetLoginHref(window.location.pathname);
    }
  };
}
