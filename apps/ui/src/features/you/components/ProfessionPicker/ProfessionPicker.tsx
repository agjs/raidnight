/**
 * The professions: read from the game when the game gives them, otherwise picked from the list up to the limit.
 */
import { ProfessionIcon } from "@/components/core/ProfessionIcon/index";
import { Icon } from "@/components/ui/Icon/index";
import { Row, RowMeta, RowName, RowText } from "@/components/ui/Row/index";

import { useProfessionPicker } from "@/features/you/components/ProfessionPicker/ProfessionPicker.hooks";
import type { IProfessionPickerProps } from "@/features/you/components/ProfessionPicker/ProfessionPicker.types";

const PROF = "flex items-center gap-3 py-2 px-0";
const OPT_ICO =
  "flex-none inline-flex items-center justify-center w-[34px] h-[34px] rounded-full bg-card-raised text-muted [&_.ico]:w-4 [&_.ico]:h-4";
const FORM = "grid gap-3.5 max-w-[560px]";
const PICK =
  "grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-2 max-w-none";

export function ProfessionPicker({ professions }: IProfessionPickerProps) {
  const model = useProfessionPicker(professions);

  if (model.view.fromGame) {
    const ownedItems = model.view.owned.map((p) => (
      <div className={PROF} key={p.name}>
        <span className={OPT_ICO}>
          <Icon name='layers' />
        </span>
        <span className='min-w-0 flex-1'>
          <b className='block text-[14.5px] text-fg'>{p.name}</b>
          <small className='block text-[12.5px] leading-[1.4] text-dim'>
            {p.makes}
          </small>
        </span>
        {p.skill !== null && (
          <span className='text-[14px] font-bold text-fg-soft'>{p.skill}</span>
        )}
      </div>
    ));

    return <div className={FORM}>{ownedItems}</div>;
  }

  const choicesItems = model.view.choices.map((c) => (
    <Row
      key={c.name}
      variant='radio'
      multiple
      disabled={c.isDisabled}
      on={c.isOn}
      onClick={c.onToggle}
    >
      <ProfessionIcon name={c.name} size={40} />
      <RowText>
        <RowName>{c.name}</RowName>
        <RowMeta>{c.makes}</RowMeta>
      </RowText>
    </Row>
  ));

  return <div className={PICK}>{choicesItems}</div>;
}

export default ProfessionPicker;
