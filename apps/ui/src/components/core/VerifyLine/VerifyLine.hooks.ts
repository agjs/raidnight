import { useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";

import { useLeaving } from "@/lib/leaving/Leaving.hooks";

import { SHELL_COPY } from "@/components/core/AppShell/AppShell.constants";
import { battleNetLoginPath } from "@/components/core/AppShell/AppShell.utils";
import type { IVerifyStart } from "@/components/core/VerifyLine/VerifyLine.types";
import { verifyOutcomeMessage } from "@/components/core/VerifyLine/VerifyLine.utils";
import { useToast } from "@/components/ui/Toast/index";

/**
 * Sends the player to Battle.net to confirm their character, and back to the page they are on. The browser takes a
 * moment to leave, so the button says it is on its way and takes no second click.
 */
export function useVerifyStart(): IVerifyStart {
  const { leaving, leave } = useLeaving();

  return {
    isOpening: leaving,
    label: leaving ? SHELL_COPY.openingBattlenet : SHELL_COPY.verifyButton,
    start: () => {
      leave(battleNetLoginPath(window.location.pathname));
    }
  };
}

/**
 * Says the Battle.net result once, from the address, on whatever page the player came back to, then clears it so a
 * refresh does not say it again. Without it a player who verified from the line under the top bar came back to
 * silence.
 */
export function useVerifyOutcome(): void {
  const [params, setParams] = useSearchParams();
  const toast = useToast();
  const outcome = params.get("battlenet");
  const reported = useRef<string | null>(null);

  useEffect(() => {
    if (outcome === null || outcome === "") {
      reported.current = null;

      return;
    }

    if (reported.current === outcome) {
      return;
    }

    reported.current = outcome;
    const verified = Number(params.get("verified") ?? 0);
    const missing = Number(params.get("missing") ?? 0);

    toast(verifyOutcomeMessage(outcome, verified, missing));
    setParams({}, { replace: true });
  }, [outcome, params, setParams, toast]);
}
