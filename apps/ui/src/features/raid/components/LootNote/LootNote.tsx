import { COPY } from "@/features/raid/components/LootNote/LootNote.constants";
import { useLootNote } from "@/features/raid/components/LootNote/LootNote.hooks";
import type { ILootNoteProps } from "@/features/raid/components/LootNote/LootNote.types";

export function LootNote(props: ILootNoteProps) {
  const view = useLootNote(props);
  const { specName, cls } = props;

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
      {view.isUpgrades && (
        <>
          {COPY.upgradesLead}
          <b>{specName}</b>
          {COPY.upgradesRest}
        </>
      )}
      {view.isStrongest && (
        <>
          {COPY.strongestLead}
          <b>{specName}</b>
          {COPY.strongestRest}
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
