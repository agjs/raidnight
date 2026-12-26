/**
 * Everyone who plays here, tanks first: who they are, what they play, what they craft. A row opens the profile.
 */
import { usePlayerList } from "@/components/core/PlayerList/PlayerList.hooks";
import { PlayerListRow } from "@/components/core/PlayerListRow/index";

export function PlayerList() {
  const view = usePlayerList();

  if (view.rows.length === 0) {
    return null;
  }

  const rows = view.rows.map((row) => (
    <PlayerListRow key={row.characterId} row={row} />
  ));

  return (
    <div className='mb-[30px] grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-x-8 gap-y-0'>
      {rows}
    </div>
  );
}

export default PlayerList;
