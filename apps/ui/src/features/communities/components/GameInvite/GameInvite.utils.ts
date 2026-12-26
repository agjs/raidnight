import { LINK_PREFIX } from "@/features/communities/components/GameInvite/GameInvite.constants";

/** A link opens in a new tab; a bare code is copied for pasting into the game. */
export function isInviteLink(value: string): boolean {
  return value.startsWith(LINK_PREFIX);
}

/** A link's copy button is the quiet second action beside "Open the invite". */
export function copyButtonVariant(isLink: boolean): "quiet" | "primary" {
  return isLink ? "quiet" : "primary";
}
