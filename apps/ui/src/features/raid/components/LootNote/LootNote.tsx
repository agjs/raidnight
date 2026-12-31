import { Button } from "@/components/ui/Button/index";
import { Toolbar, ToolbarTools } from "@/components/ui/Toolbar/index";

import { COPY } from "@/features/raid/components/LootNote/LootNote.constants";
import { useLootNote } from "@/features/raid/components/LootNote/LootNote.hooks";
import type { ILootNoteProps } from "@/features/raid/components/LootNote/LootNote.types";

export function LootNote(props: ILootNoteProps) {
  const view = useLootNote(props);
  const { specName, cls } = props;

  if (view.isSuggested) {
    return (
      <div className='mt-3 text-[14px] text-muted'>
        <Toolbar gap='none'>
          <span>{view.gear}</span>
          <ToolbarTools>
            <Button
              variant='link'
              disabled={view.isChecking}
              onClick={view.onRefresh}
            >
              {view.refreshLabel}
            </Button>
          </ToolbarTools>
        </Toolbar>
        <p className='mt-1 mb-0 max-w-[640px] text-dim'>
          {COPY.suggestions}
          <b>{specName}</b>
          {view.note}
        </p>
      </div>
    );
  }

  return (
    <p className='mt-3 mb-0 max-w-[640px] text-[14px] text-dim'>
      {view.isBis && (
        <>
          {COPY.bisLead}
          <b>{specName}</b>
          {COPY.bisHas} {view.totalPieces}
          {COPY.bisPieces}
          {view.piecesInRaid}
          {COPY.bisDrop}
        </>
      )}
      {view.isUsable && (
        <>
          {COPY.usableLead}
          <b>{cls}</b>
          {COPY.usableRest}
        </>
      )}
      {view.isAll && (
        <>
          {COPY.allLead}
          {cls}
          {COPY.allRest}
        </>
      )}
    </p>
  );
}

export default LootNote;
