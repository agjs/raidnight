/*
 * The characters Blizzard says are on the account, highest level first. Pick one, or type it in.
 */
import { STEP_CLASS } from "@/components/core/CharacterStep/CharacterStep.constants";
import { useCharacterStepWhichView } from "@/components/core/CharacterStepWhich/CharacterStepWhich.hooks";
import type { ICharacterStepWhichProps } from "@/components/core/CharacterStepWhich/CharacterStepWhich.types";
import { ClassIcon } from "@/components/core/ClassIcon/index";
import { Button } from "@/components/ui/Button/index";
import { Icon } from "@/components/ui/Icon/index";
import { Row } from "@/components/ui/Row/index";

export function CharacterStepWhich({ rows, onHand }: ICharacterStepWhichProps) {
  const view = useCharacterStepWhichView();

  const rowsItems = rows.map((row) => (
    <Row key={row.key} variant='list' onClick={row.onPick}>
      {row.cls === null ? (
        <span className={STEP_CLASS.rowNoIcon} />
      ) : (
        <ClassIcon cls={row.cls} size={40} />
      )}
      <span className={STEP_CLASS.grow}>
        <b className={STEP_CLASS.rowName} style={row.nameStyle}>
          {row.firstName}
          {row.surname !== null && (
            <span className={STEP_CLASS.rowSurname}> {row.surname}</span>
          )}
        </b>
        <small className={STEP_CLASS.rowDetail}>{row.detail}</small>
      </span>
      <Icon name='chevron' />
    </Row>
  ));

  return (
    <div className={STEP_CLASS.narrow}>
      <h2 className={STEP_CLASS.whichHeading}>{view.whichOne}</h2>
      <div className={STEP_CLASS.list}>{rowsItems}</div>
      <p className={STEP_CLASS.alt}>
        <Button variant='subtle' onClick={onHand}>
          <Icon name='edit' />
          {view.notInList}
        </Button>
      </p>
    </div>
  );
}

export default CharacterStepWhich;
