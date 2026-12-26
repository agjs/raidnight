import { Frame } from "@/components/ui/Frame/index";

import { LineUpMenu } from "@/features/raid/components/LineUpMenu/index";
import { useLineUpSlot } from "@/features/raid/components/LineUpSlot/LineUpSlot.hooks";
import type { ILineUpSlotProps } from "@/features/raid/components/LineUpSlot/LineUpSlot.types";

// `lu-slot` stays as a hook: the frame's pin mark sits closer to the small text inside a slot (Frame.constants).
/** One player's place on the boss: a frame that can be dragged onto another place, and opens the menu on a click. */
export function LineUpSlot(props: ILineUpSlotProps) {
  const { frame, editing, onProfilePick } = useLineUpSlot(props);
  const { player, role, out = false } = props;

  if (editing === null) {
    return <Frame {...frame} onPick={onProfilePick} />;
  }

  return (
    <div className='lu-slot relative min-w-0'>
      <Frame
        {...frame}
        pinned={editing.pinned}
        onPick={editing.onPick}
        dnd={editing.dnd}
        over={editing.over}
        lifted={editing.lifted}
      />
      {editing.menu !== null && (
        <LineUpMenu
          edit={editing.menu.edit}
          player={player}
          role={role}
          out={out}
          withId={editing.menu.withId}
        />
      )}
    </div>
  );
}

export default LineUpSlot;
