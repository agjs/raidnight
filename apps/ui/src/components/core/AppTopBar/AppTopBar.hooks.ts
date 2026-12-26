import {
  useAccountCharacter,
  useAccountSession
} from "@/hooks/useAccount.hooks";

/** What the top bar reads from the account: the session, and the player's character. */
export function useHudAccount() {
  return { session: useAccountSession(), character: useAccountCharacter() };
}
