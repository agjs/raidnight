/*
 * The first screen of the step: one big suggested way, Battle.net, and one quiet other way, typing it in.
 * Nothing else on the screen.
 */
import { BattlenetMark } from "@/components/core/BattlenetMark/index";
import { STEP_CLASS } from "@/components/core/CharacterStep/CharacterStep.constants";
import { useCharacterStepHowView } from "@/components/core/CharacterStepHow/CharacterStepHow.hooks";
import type { ICharacterStepHowProps } from "@/components/core/CharacterStepHow/CharacterStepHow.types";
import { Button } from "@/components/ui/Button/index";
import { Cap } from "@/components/ui/Cap/index";
import { Icon } from "@/components/ui/Icon/index";

export function CharacterStepHow({
  outcomeText,
  onBattlenet,
  onHand
}: ICharacterStepHowProps) {
  const view = useCharacterStepHowView();

  return (
    <div className={STEP_CLASS.narrow}>
      {outcomeText !== null && (
        <p className={STEP_CLASS.said}>
          <Icon name='help' />
          {outcomeText}
        </p>
      )}
      <div className={STEP_CLASS.recommended}>
        <Cap as='span'>{view.recommended}</Cap>
      </div>
      <Button size='hero' onClick={onBattlenet}>
        <BattlenetMark size={26} />
        <span>{view.bringFromBattlenet}</span>
        <Icon name='open' />
      </Button>
      <ul className={STEP_CLASS.why}>
        <li className={STEP_CLASS.whyItem}>
          <Icon name='tick' />
          {view.nothingToType}
        </li>
        <li className={STEP_CLASS.whyItem}>
          <Icon name='tick' />
          {view.verifiedAsYours}
        </li>
        <li className={STEP_CLASS.whyItem}>
          <Icon name='tick' />
          {view.onlyListSeen}
        </li>
      </ul>
      <p className={STEP_CLASS.or}>
        {view.orPrefix}{" "}
        <Button variant='subtle' onClick={onHand}>
          <Icon name='edit' />
          {view.typeItIn}
        </Button>
        <span>{view.verifyLater}</span>
      </p>
    </div>
  );
}

export default CharacterStepHow;
