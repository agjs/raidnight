/*
 * The character as a settled fact: who it is on one line, and what can be done about it. Verified: nothing to fill
 * in. Typed and not verified yet: the way to prove it, and a quiet way to change what was typed.
 */
import { BattlenetMark } from "@/components/core/BattlenetMark/index";
import { STEP_CLASS } from "@/components/core/CharacterStep/CharacterStep.constants";
import { CharacterStepClassTiles } from "@/components/core/CharacterStepClassTiles/index";
import { useCharacterStepPickedView } from "@/components/core/CharacterStepPicked/CharacterStepPicked.hooks";
import type { ICharacterStepPickedProps } from "@/components/core/CharacterStepPicked/CharacterStepPicked.types";
import { ClassIcon } from "@/components/core/ClassIcon/index";
import { Button } from "@/components/ui/Button/index";
import { Field, Input } from "@/components/ui/Field/index";
import { Icon } from "@/components/ui/Icon/index";

export function CharacterStepPicked({ picked }: ICharacterStepPickedProps) {
  const view = useCharacterStepPickedView();

  return (
    <>
      <div className={STEP_CLASS.picked}>
        <ClassIcon cls={picked.cls} size={48} />
        <span className={STEP_CLASS.pickedText}>
          <b className={STEP_CLASS.pickedName}>
            <span style={picked.nameStyle}>{picked.firstName}</span>{" "}
            {picked.surname}
            {picked.isVerified && (
              <span className={STEP_CLASS.verified} title={view.verifiedTitle}>
                <Icon name='tick' />
              </span>
            )}
          </b>
          <small className={STEP_CLASS.pickedDetail}>{picked.detail}</small>
        </span>
        {picked.pickAnother !== null && (
          <Button
            variant='quiet'
            size='small'
            onClick={picked.pickAnother.onClick}
          >
            <Icon name='undo' />
            {view.pickAnother}
          </Button>
        )}
        {picked.battlenetButton !== null && (
          <Button
            variant='bnet'
            size='small'
            onClick={picked.battlenetButton.onClick}
          >
            <BattlenetMark />
            {picked.battlenetButton.label}
          </Button>
        )}
      </div>
      {picked.onEdit !== null && (
        <p className={STEP_CLASS.altUnder}>
          <Button variant='subtle' onClick={picked.onEdit}>
            <Icon name='edit' />
            {view.changeDetails}
          </Button>
        </p>
      )}
      {/* Blizzard did not give a surname or a class we know: ask only for that */}
      {picked.surnameInput !== null && (
        <div className={STEP_CLASS.fieldGap}>
          <Field>
            {view.surnameLabel}
            <Input
              value={picked.surnameInput.value}
              maxLength={24}
              autoComplete='off'
              onChange={picked.surnameInput.onChange}
            />
          </Field>
        </div>
      )}
      {picked.classTiles !== null && (
        <CharacterStepClassTiles tiles={picked.classTiles} />
      )}
    </>
  );
}

export default CharacterStepPicked;
