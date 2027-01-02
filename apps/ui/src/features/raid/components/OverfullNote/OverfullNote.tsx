// More players than places: said to the leader above the line-up, with the way out beside it.
import { Button } from "@/components/ui/Button/index";
import { Icon } from "@/components/ui/Icon/index";

import { COPY } from "@/features/raid/components/OverfullNote/OverfullNote.constants";
import { useOverfullNote } from "@/features/raid/components/OverfullNote/OverfullNote.hooks";
import type { IOverfullNoteProps } from "@/features/raid/components/OverfullNote/OverfullNote.types";

export function OverfullNote(props: IOverfullNoteProps) {
  const text = useOverfullNote(props);

  if (text === null) {
    return null;
  }

  return (
    <div className='mb-5 flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-hairline bg-card px-4 py-3 text-[14.5px] text-fg-soft'>
      <span>
        <b className='text-fg'>{text}</b> {COPY.hint}
      </span>
      <Button size='small' onClick={props.onSplit}>
        <Icon name='users' />
        {COPY.split}
      </Button>
    </div>
  );
}

export default OverfullNote;
