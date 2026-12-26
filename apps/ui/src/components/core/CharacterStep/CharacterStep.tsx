/**
 * Step 1: who you play. With Battle.net in the picture this is three small moments, not one long form:
 *   1. How: bring the character from Battle.net (suggested), or type it in.
 *   2. Which: with Battle.net, pick one of the characters on the account. Name, region, faction and class come from
 *      Blizzard, so they are not asked. By hand, they are.
 *   3. How you play it: main spec and an optional second one. Blizzard does not know this, so it is always asked.
 * An existing character opens straight at its details.
 */
import { BattlenetMark } from "@/components/core/BattlenetMark/index";
import {
  COPY,
  STEP_CLASS
} from "@/components/core/CharacterStep/CharacterStep.constants";
import { useCharacterStep } from "@/components/core/CharacterStep/CharacterStep.hooks";
import type {
  ICharacterStageView,
  ICharacterStepProps,
  ICharacterStepViewProps
} from "@/components/core/CharacterStep/CharacterStep.types";
import { CharacterStepDetails } from "@/components/core/CharacterStepDetails/index";
import { CharacterStepHow } from "@/components/core/CharacterStepHow/index";
import { CharacterStepIdentity } from "@/components/core/CharacterStepIdentity/index";
import { CharacterStepPicked } from "@/components/core/CharacterStepPicked/index";
import { CharacterStepWhich } from "@/components/core/CharacterStepWhich/index";
import { Button } from "@/components/ui/Button/index";

export function CharacterStepView({ view }: ICharacterStepViewProps) {
  return <CharacterStage stage={view.stage} />;
}

function CharacterStage({ stage }: { stage: ICharacterStageView }) {
  if (stage.kind === "how") {
    return (
      <CharacterStepHow
        outcomeText={stage.outcomeText}
        onBattlenet={stage.onBattlenet}
        onHand={stage.onHand}
      />
    );
  }

  if (stage.kind === "which") {
    return <CharacterStepWhich rows={stage.rows} onHand={stage.onHand} />;
  }

  if (stage.kind === "hand") {
    return (
      <CharacterStepDetails
        details={stage.details}
        top={
          <>
            <p className={STEP_CLASS.altTop}>
              <Button variant='subtle' onClick={stage.onBattlenetInstead}>
                <BattlenetMark size={14} />
                {COPY.insteadLink}
              </Button>
            </p>
            <CharacterStepIdentity identity={stage.identity} />
          </>
        }
      />
    );
  }

  return (
    <CharacterStepDetails
      details={stage.details}
      top={<CharacterStepPicked picked={stage.picked} />}
    />
  );
}

export function CharacterStep(props: ICharacterStepProps) {
  const view = useCharacterStep(props);

  if (view === null) {
    return null;
  }

  return <CharacterStepView view={view} />;
}

export default CharacterStep;
