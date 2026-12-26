import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { useBattlenetCharacters } from "@/lib/character/Character.queries";
import type { IBattlenetCharacter } from "@/lib/character/Character.types";
import { useMyCharacters } from "@/lib/session/Session.queries";

import { stageView } from "@/components/core/CharacterStep/CharacterStep.stage.utils";
import type {
  CharacterSetPatch,
  CharacterStage,
  ICharacterStepProps,
  ICharacterStepView
} from "@/components/core/CharacterStep/CharacterStep.types";
import {
  isReadyStage,
  isSameCharacter,
  isVerifiedCharacter,
  openingStage,
  patchFromAccount
} from "@/components/core/CharacterStep/CharacterStep.utils";

/**
 * The sign-in outcome and "?how=1", read once when the step first opens. The Battle.net result is cleared from the
 * address so a refresh does not say it again.
 */
export function useCharacterEntry() {
  const [params, setParams] = useSearchParams();
  const [outcome] = useState(() => params.get("battlenet"));
  const [preview] = useState(() => params.get("how") === "1");
  const hasOutcome = Boolean(params.get("battlenet"));

  useEffect(() => {
    if (hasOutcome) {
      setParams({}, { replace: true });
    }
  }, [hasOutcome, setParams]);

  return { outcome, preview };
}

/**
 * Everything the step shows, worked out from the character, the Battle.net account and the characters already known.
 * Null while the account or the known characters are still loading.
 */
export function useCharacterStep(
  props: ICharacterStepProps
): ICharacterStepView | null {
  const { draft, onChange, specs, onReady } = props;
  const { data: account } = useBattlenetCharacters();
  const { data: mine } = useMyCharacters();
  const { outcome, preview } = useCharacterEntry();
  const [chosen, setChosen] = useState<CharacterStage | null>(null);
  const isLoaded = account !== undefined && mine !== undefined;
  const hasAccount = (account ?? []).length > 0;
  const stage =
    chosen ??
    openingStage({
      preview,
      firstName: draft.firstName,
      hasAccountCharacters: hasAccount
    });
  const isReady = isReadyStage(stage);

  useEffect(() => {
    if (isLoaded) {
      onReady?.(isReady);
    }
  }, [isLoaded, isReady, onReady]);

  if (!account || !mine) {
    return null;
  }

  const set: CharacterSetPatch = (patch) => {
    onChange({ ...draft, ...patch });
  };

  const go = (next: CharacterStage) => {
    setChosen(next);
  };

  const pick = (c: IBattlenetCharacter) => {
    onChange({ ...draft, ...patchFromAccount(c, draft, specs) });
    go("yours");
  };

  const fromAccount = account.find((c) => isSameCharacter(c, draft)) ?? null;
  const verified = isVerifiedCharacter(mine, draft, fromAccount !== null);

  return {
    stage: stageView({
      stage,
      outcome,
      account,
      hasAccount,
      draft,
      specs,
      fromAccount,
      verified,
      set,
      go,
      pick
    })
  };
}
