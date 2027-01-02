import { useState } from "react";

import { useToast } from "@/components/ui/Toast/index";

import { useMoveTeamMutation } from "@/features/raid/Raid.teams.mutations";
import { useTeams } from "@/features/raid/Raid.teams.queries";
import type {
  ITeamMove,
  ITeamsPage,
  TeamLetter
} from "@/features/raid/Raid.teams.types";
import {
  isChange,
  playerOf,
  rowOf,
  spotOf
} from "@/features/raid/Raid.teams.utils";
import type { LineUpGroup } from "@/features/raid/Raid.types";
import { sentence } from "@/features/raid/components/LineUp/LineUpEdit.utils";
import { COPY } from "@/features/raid/components/TeamsBoard/TeamsBoard.constants";
import type {
  ITeamsBoardView,
  ITeamsEdit
} from "@/features/raid/components/TeamsBoard/TeamsBoard.types";

/** Sends one move, and says so when the player's class cannot play the role they were put in. */
function useMove(raidId: string, page: ITeamsPage | undefined) {
  const mutation = useMoveTeamMutation(raidId);
  const toast = useToast();

  return (move: ITeamMove) => {
    if (page === undefined || !isChange(page, move)) {
      return;
    }

    const name = playerOf(page, move.characterId)?.name;

    mutation.mutate(move, {
      onSuccess: ({ role }) => {
        if (
          name !== undefined &&
          move.group !== undefined &&
          rowOf(role) !== move.group
        ) {
          toast(`${name}${COPY.cannotPlay}`);
        }
      },
      onError: (error) => {
        toast(sentence(error.message));
      }
    });
  };
}

/** The player a leader has in the hand, and what putting them somewhere does. */
function useHand(page: ITeamsPage | undefined, move: (m: ITeamMove) => void) {
  const [held, setHeld] = useState<string | null>(null);
  const [isDragging, setDragging] = useState(false);
  const [over, setOver] = useState<string | null>(null);
  const [place, setPlace] = useState<{
    to: TeamLetter;
    group: LineUpGroup | null;
  } | null>(null);

  const letGo = () => {
    setHeld(null);
    setDragging(false);
    setOver(null);
  };

  const send = (change: Omit<ITeamMove, "characterId">) => {
    if (held !== null) {
      move({ characterId: held, ...change });
    }

    letGo();
  };

  const onPut: ITeamsEdit["onPut"] = (to, group) => {
    send({ to, group });
  };

  const onSwap: ITeamsEdit["onSwap"] = (id) => {
    const to = page === undefined ? undefined : spotOf(page, id);
    const other = page === undefined ? undefined : playerOf(page, id);

    if (held === null || page === undefined || to === undefined) {
      letGo();

      return;
    }

    // dropped on a player of their own team, they join that player's row
    send(
      spotOf(page, held) === to
        ? { to, group: other === undefined ? undefined : rowOf(other.role) }
        : { to, swapWith: id }
    );
  };

  const edit: ITeamsEdit = {
    held,
    over,
    isDragging,
    onPick: (id) => {
      if (held === null) {
        setHeld(id);
      } else if (held === id) {
        letGo();
      } else {
        onSwap(id);
      }
    },
    onDragStart: (id) => {
      setHeld(id);
      setDragging(true);
    },
    onDragEnd: letGo,
    setOver,
    onPut,
    onSwap,
    onFill: (to, group) => {
      if (held === null) {
        setPlace({ to, group });
      } else {
        onPut(to, group ?? undefined);
      }
    }
  };

  return { edit, letGo, place, setPlace };
}

export function useTeamsBoard(raidId: string): ITeamsBoardView | null {
  const { data: page } = useTeams(raidId);
  const move = useMove(raidId, page);
  const { edit, letGo, place, setPlace } = useHand(page, move);
  const [isJoinOpen, setJoinOpen] = useState(false);

  if (page === undefined) {
    return null;
  }

  const held = edit.held === null ? undefined : playerOf(page, edit.held);
  const spot = held === undefined ? undefined : spotOf(page, held.id);
  const team = page.teams.find((other) => other.letter === place?.to);

  return {
    teams: page.teams,
    aside: page.aside,
    isAsideShown: page.canArrange || page.aside.length > 0,
    edit: page.canArrange ? edit : null,
    // a dragged player is put down by dropping: the bar is for one that was pressed
    heldPlayer:
      held === undefined ||
      spot === undefined ||
      edit.isDragging ||
      !page.canArrange
        ? null
        : { player: held, spot, onPut: edit.onPut },
    onLetGo: letGo,
    picking:
      place === null || team === undefined
        ? null
        : { team, group: place.group },
    onPicked: (characterId) => {
      if (place !== null) {
        move({
          characterId,
          to: place.to,
          group: place.group ?? undefined
        });
      }

      setPlace(null);
    },
    onClosePick: () => {
      setPlace(null);
    },
    isJoinOpen,
    onOpenJoin: () => {
      setJoinOpen(true);
    },
    onCloseJoin: () => {
      setJoinOpen(false);
    }
  };
}
