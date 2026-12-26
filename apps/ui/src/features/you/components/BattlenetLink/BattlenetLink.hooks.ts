import { useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";

import { useToast } from "@/components/ui/Toast/index";

import { COPY } from "@/features/you/components/BattlenetLink/BattlenetLink.constants";
import type {
  IBattlenetLinkProps,
  IBattlenetLinkView
} from "@/features/you/components/BattlenetLink/BattlenetLink.types";
import {
  battlenetLoginHref,
  linkOutcomeMessage
} from "@/features/you/components/BattlenetLink/BattlenetLink.utils";

/**
 * Says the sign-in result once, from the address, then clears it so a refresh does not say it again.
 */
export function useBattlenetOutcome(): void {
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

    toast(linkOutcomeMessage(outcome, verified, missing));
    setParams({}, { replace: true });
  }, [outcome, params, setParams, toast]);
}

/**
 * Proving the characters are yours: a second sign-in with Blizzard, done once.
 */
export function useBattlenetLink({
  allVerified,
  any
}: IBattlenetLinkProps): IBattlenetLinkView {
  useBattlenetOutcome();

  return {
    label: any ? COPY.checkAgain : COPY.verify,
    title: allVerified ? COPY.verifiedTitle : COPY.verifyTitle,
    onStart: () => {
      window.location.href = battlenetLoginHref(window.location.pathname);
    }
  };
}
