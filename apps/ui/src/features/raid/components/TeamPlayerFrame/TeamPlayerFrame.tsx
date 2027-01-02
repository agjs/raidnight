// One player of a team. For a leader it can be pressed, dragged, and dropped on.
import { Frame } from "@/components/ui/Frame/index";

import { useTeamPlayerFrame } from "@/features/raid/components/TeamPlayerFrame/TeamPlayerFrame.hooks";
import type { ITeamPlayerFrameProps } from "@/features/raid/components/TeamPlayerFrame/TeamPlayerFrame.types";

export function TeamPlayerFrame(props: ITeamPlayerFrameProps) {
  const { player } = props;
  const hand = useTeamPlayerFrame(props);

  return (
    <Frame
      name={player.name}
      cls={player.cls}
      role={player.role}
      you={player.isYou}
      tentative={player.tentative}
      {...hand}
    />
  );
}

export default TeamPlayerFrame;
