import { cn } from "@/lib/classnames/cn";

import { Button } from "@/components/ui/Button/index";
import { Icon } from "@/components/ui/Icon/index";

import { COPY } from "@/features/raid/components/LineUpEditBar/LineUpEditBar.constants";
import { useLineUpEditBar } from "@/features/raid/components/LineUpEditBar/LineUpEditBar.hooks";
import type { ILineUpEditBarProps } from "@/features/raid/components/LineUpEditBar/LineUpEditBar.types";

// while a swap waits for its second player the bar is a filled panel; otherwise it is one quiet line of text
const SWAP_BAR =
  "mb-4 flex flex-wrap items-center justify-between gap-3 rounded-[12px] bg-panel px-3.5 py-2.5 text-[13.5px] text-fg-soft";
const HINT_BAR =
  "-mt-1 mb-3.5 flex flex-wrap items-center justify-between gap-3 rounded-[12px] text-[13.5px] text-fg-soft";

/** The bar above the line-up while editing: what to do next, and a cancel while a swap waits for its second player. */
export function LineUpEditBar(props: ILineUpEditBarProps) {
  const view = useLineUpEditBar(props);

  if (!props.edit.active) {
    return null;
  }

  return (
    <div
      className={cn(view.swapName === null ? HINT_BAR : SWAP_BAR)}
      role='status'
    >
      {view.swapName !== null && (
        <>
          <span>
            {COPY.pickToSwap}
            <b>{view.swapName}</b>.
          </span>
          <Button variant='steel' size='small' onClick={view.onCancel}>
            <Icon name='close' />
            {COPY.cancel}
          </Button>
        </>
      )}
      {view.swapName === null && (
        <span className='inline-flex items-center gap-[7px] text-[13px] text-dim'>
          <Icon name='edit' size={13} tone='brass' />
          {view.hint}
        </span>
      )}
    </div>
  );
}

export default LineUpEditBar;
