import { battleNetLoginPath } from "@/components/core/AppShell/AppShell.utils";
import type { IVerifyStart } from "@/components/core/VerifyLine/VerifyLine.types";

/** Sends the player to Battle.net to confirm their character, and back to the page they are on. */
export function useVerifyStart(): IVerifyStart {
  return {
    start: () => {
      window.location.href = battleNetLoginPath(window.location.pathname);
    }
  };
}
