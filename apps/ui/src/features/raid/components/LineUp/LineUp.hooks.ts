import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import { cn } from "@/lib/classnames/cn";
import { usePlayers } from "@/lib/community/Community.queries";
import { roleOfSpec } from "@/lib/game/specs";

import { playerPath } from "@/components/core/ProfilePage/ProfilePage.utils";

import type {
  ILineUpProps,
  ILineUpView,
  IRemoving
} from "@/features/raid/components/LineUp/LineUp.types";
import {
  currentBossIndex,
  firstBossIndex,
  hasPickOn,
  isOver,
  lineUpMode,
  lineUpNote,
  needTextOf,
  roleGroupsOf,
  sizeMark,
  standbyOf,
  yourNoteFor
} from "@/features/raid/components/LineUp/LineUp.utils";
import { useLineUpEdit } from "@/features/raid/components/LineUp/LineUpEdit.hooks";
import type { IOpenPlace } from "@/features/raid/components/LineUp/LineUpEdit.types";

import { GRID } from "./LineUp.constants";

export function useLineUp(props: ILineUpProps): ILineUpView | null {
  const { plan, loot, reserves, editRole } = props;
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const { data: everyone } = usePlayers();

  const bossIndex = currentBossIndex(params.get("boss"), plan.bosses);
  const boss = plan.bosses[bossIndex];
  const mode = lineUpMode(params.get("view"));
  const canEdit =
    editRole !== null && (editRole === "leader" || mode === "groups");
  const [removing, setRemoving] = useState<IRemoving | null>(null);
  const [assigning, setAssigning] = useState<IOpenPlace | null>(null);
  const lineUpEdit = useLineUpEdit(
    canEdit,
    plan.raid.id,
    bossIndex,
    boss?.name ?? "",
    editRole ?? "helper",
    plan.players,
    (id) => boss?.parties.find((party) => party.members.includes(id))?.number
  );

  /*
   * A leader, on a raid that is not over, can take a player out of it, sign a member up into an open place, and
   * sees who waits and who was removed.
   */
  const leads = editRole === "leader";
  const edit = leads
    ? { ...lineUpEdit, onRemove: setRemoving, onAssign: setAssigning }
    : lineUpEdit;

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
    // only the bosses to fight: the ones killed on an earlier night are said in the raid's header
    stripItems: plan.bosses.flatMap((item, index) =>
      item.down === true
        ? []
        : [
            {
              name: item.name,
              ordinal: index + 1,
              isCurrent: index === bossIndex,
              hasPick: hasPickOn(loot, reserves.picks, index),
              note: yourNoteFor(you, index),
              onSelect: () => {
                setBossParam("boss", String(index));
              }
            }
          ]
    ),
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
    changes:
      !nobody && bossIndex > firstBossIndex(plan.bosses) ? boss.changes : null,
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
    standby: leads
      ? standbyOf(plan, (id) => {
          const spec = everyone?.find(
            (candidate) => candidate.characterId === id
          )?.spec;

          return spec === undefined ? undefined : roleOfSpec(spec);
        })
      : [],
    removed: leads ? (plan.removed ?? []) : [],
    belowBar: leads ? (plan.gear?.below ?? []) : [],
    entryWaiting: leads ? (plan.entryWaiting ?? []) : [],
    onRemove: setRemoving,
    removing,
    onCloseRemoving: () => {
      setRemoving(null);
    },
    assigning,
    onCloseAssigning: () => {
      setAssigning(null);
    },
    bossName: boss.name,
    raid: plan.raid,
    howText: isOver(plan) ? null : lineUpNote(plan.raid),
    showEditBar: !nobody
  };
}
