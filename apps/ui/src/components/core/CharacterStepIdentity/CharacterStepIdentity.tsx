/*
 * By hand: the name, the region, the faction and the class. Each choice is a chip; the class is a tile.
 */
import { cn } from "@/lib/classnames/cn";

import { STEP_CLASS } from "@/components/core/CharacterStep/CharacterStep.constants";
import type { ICharacterChoiceView } from "@/components/core/CharacterStep/CharacterStep.types";
import { CharacterStepClassTiles } from "@/components/core/CharacterStepClassTiles/index";
import { useCharacterStepIdentityView } from "@/components/core/CharacterStepIdentity/CharacterStepIdentity.hooks";
import type { ICharacterStepIdentityProps } from "@/components/core/CharacterStepIdentity/CharacterStepIdentity.types";
import { Cap } from "@/components/ui/Cap/index";
import { Field, Input } from "@/components/ui/Field/index";
import { Chip } from "@/components/ui/Seg/index";

function Choice({ choice }: { choice: ICharacterChoiceView }) {
  return (
    <Chip on={choice.isOn} aria-pressed={choice.isOn} onClick={choice.onSelect}>
      {choice.label}
    </Chip>
  );
}

export function CharacterStepIdentity({
  identity
}: ICharacterStepIdentityProps) {
  const view = useCharacterStepIdentityView();

  const factionsItems = identity.factions.map((choice) => (
    <Choice key={choice.key} choice={choice} />
  ));

  const regionsItems = identity.regions.map((choice) => (
    <Choice key={choice.key} choice={choice} />
  ));

  return (
    <>
      <div className={STEP_CLASS.grid}>
        <Field>
          {view.firstNameLabel}
          <Input
            value={identity.firstName}
            maxLength={20}
            autoComplete='off'
            onChange={identity.onFirstNameChange}
          />
        </Field>
        <Field>
          {view.surnameLabel}
          <Input
            value={identity.surname}
            maxLength={24}
            autoComplete='off'
            onChange={identity.onSurnameChange}
          />
        </Field>
      </div>
      <div className={cn(STEP_CLASS.grid, STEP_CLASS.gridGap)}>
        <div>
          <Cap as='h3' gap='md' lead='section'>
            {view.regionHeading}
          </Cap>
          <div className={STEP_CLASS.choices}>{regionsItems}</div>
        </div>
        <div>
          <Cap as='h3' gap='md' lead='section'>
            {view.factionHeading}
          </Cap>
          <div className={STEP_CLASS.choices}>{factionsItems}</div>
        </div>
      </div>
      <CharacterStepClassTiles tiles={identity.classTiles} />
    </>
  );
}

export default CharacterStepIdentity;
