import { useNavigate, useSearchParams } from "react-router-dom";

import { cn } from "@/lib/classnames/cn";
import { usePlayers } from "@/lib/community/Community.queries";

import { playerPath } from "@/components/core/ProfilePage/ProfilePage.utils";

import type {
  ILineUpProps,
  ILineUpView
} from "@/features/raid/components/LineUp/LineUp.types";
import {
  currentBossIndex,
  hasPickOn,
  isOver,
  lineUpMode,
  lineUpNote,
  needTextOf,
  roleGroupsOf,
  sizeMark,
  yourNoteFor
} from "@/features/raid/components/LineUp/LineUp.utils";
import { useLineUpEdit } from "@/features/raid/components/LineUp/LineUpEdit.hooks";

import { GRID } from "./LineUp.constants";

export function useLineUp(props: ILineUpProps): ILineUpView | null {
  const { plan, loot, reserves, editRole } = props;
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const { data: everyone } = usePlayers();

  const bossIndex = currentBossIndex(params.get("boss"), plan.bosses.length);
  const boss = plan.bosses[bossIndex];
  const mode = lineUpMode(params.get("view"));
  const canEdit =
    editRole !== null && (editRole === "leader" || mode === "groups");
  const edit = useLineUpEdit(
    canEdit,
    plan.raid.id,
    bossIndex,
    boss?.name ?? "",
    editRole ?? "helper",
    plan.players,
    (id) => boss?.parties.find((party) => party.members.includes(id))?.number
  );

  if (boss === undefined) {
    return null;
  }

  // nobody is counted in yet: a new raid, or a new community
  const nobody = plan.players.length === 0;
  const isGroupsView = mode === "groups";
  const you = plan.players.find((player) => player.isYou);

  const setBossParam = (key: string, value: string) => {
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous);

        next.set(key, value);

        return next;
      },
      { replace: true }
    );
  };

  const onProfile = (id: string) => {
    const player = everyone?.find((candidate) => candidate.characterId === id);

    if (player !== undefined) {
      void navigate(playerPath(player));
    }
  };

  return {
    gridClassName: cn(GRID, sizeMark(plan.raid.size)),
    stripItems: plan.bosses.map((item, index) => ({
      name: item.name,
      ordinal: index + 1,
      isCurrent: index === bossIndex,
      hasPick: hasPickOn(loot, reserves.picks, index),
      note: yourNoteFor(you, index),
      onSelect: () => {
        setBossParam("boss", String(index));
      }
    })),
    header: {
      name: boss.name,
      need: needTextOf(boss.need),
      guideUrl: boss.guideUrl,
      showSwitch: !nobody,
      mode,
      onShowRoles: () => {
        setBossParam("view", "roles");
      },
      onShowGroups: () => {
        setBossParam("view", "groups");
      }
    },
    changes: !nobody && bossIndex > 0 ? boss.changes : null,
    showParties: isGroupsView && !nobody,
    parties: boss.parties,
    buffs: boss.buffs,
    players: plan.players,
    bossIndex,
    roleGroups: roleGroupsOf(plan.players, bossIndex, boss.need),
    onProfile,
    activeEdit: edit.active ? edit : null,
    edit,
    isGroupsView,
    sitting: plan.players.filter(
      (player) => (player.slots[bossIndex] ?? "out") === "out"
    ),
    // an ended raid's line-up is the record: there is nothing to say about how it behaves
    howText: isOver(plan) ? null : lineUpNote(plan.raid),
    showEditBar: !nobody
  };
}
