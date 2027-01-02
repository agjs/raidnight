import { useEffect } from "react";

import { usePlayers } from "@/lib/community/Community.queries";
import { ROLE_NAME } from "@/lib/game/specs";

import { playerPath } from "@/components/core/ProfilePage/ProfilePage.utils";

import {
  useSetStandbyMutation,
  useSetTentativeMutation
} from "@/features/raid/Raid.assign.mutations";
import { useLineUpOptions } from "@/features/raid/Raid.queries";
import type { ILineUpOption } from "@/features/raid/Raid.types";
import { useLineUpChange } from "@/features/raid/components/LineUp/LineUpEdit.hooks";
import type { ILineUpEdit } from "@/features/raid/components/LineUp/LineUpEdit.types";
import { COPY } from "@/features/raid/components/LineUpMenu/LineUpMenu.constants";
import type {
  ILineUpMenuProps,
  ILineUpMenuRowView,
  ILineUpMenuView
} from "@/features/raid/components/LineUpMenu/LineUpMenu.types";
import {
  detailLine,
  isInsideMenuArea,
  menuIconOf
} from "@/features/raid/components/LineUpMenu/LineUpMenu.utils";

export function useLineUpMenu(props: ILineUpMenuProps): ILineUpMenuView {
  const { edit, player, role, out, withId } = props;
  const id = player.id;
  const isSwap = withId !== undefined;
  const isLeaderMove = edit.role === "leader" && !isSwap;
  const change = useLineUpChange();
  const setTentative = useSetTentativeMutation();
  const isMaybe = player.tentative === true;
  const setStandby = useSetStandbyMutation();
  const isAside = player.aside === true;
  const options = useLineUpOptions(
    edit.raidId,
    edit.bossIndex,
    id,
    { later: edit.later, withCharacterId: withId },
    true
  );
  const { data: everyone } = usePlayers();

  /*
   * Swapping with a chosen player is done by dragging (or by "Swap places with…"), so those rows are left out.
   * On standby by a leader's choice the one move is back into the line-up: the planner places nobody held there.
   */
  const list = (options.data ?? []).filter(
    (option) =>
      !isAside &&
      !(option.action.kind === "group" && option.action.swapWith !== undefined)
  );

  useMenuDismiss(edit.setMenu);

  // a refused move says why in a toast (useLineUpChange) and leaves the menu open
  const apply = (option: ILineUpOption) => {
    change.apply(
      [edit.raidId, edit.bossIndex, id, option.action, edit.later],
      () => {
        edit.setMenu(null);
      }
    );
  };

  const rows: ILineUpMenuRowView[] = list.map((option) => {
    const icon = menuIconOf(option.action);

    return {
      key: `${option.title}-${JSON.stringify(option.action)}`,
      roleIcon: icon.role,
      iconName: icon.iconName,
      disabled: change.isPending,
      onSelect: () => {
        apply(option);
      },
      title: option.title,
      // one line each; the boss-by-boss detail is the tooltip
      warning: detailLine(option.breaksLine, option.breaks),
      hint: option.hint,
      note: option.note ?? null,
      skipped: detailLine(option.skippedLine, option.skipped)
    };
  });

  const profile = everyone?.find((candidate) => candidate.characterId === id);
  const place = out
    ? `${COPY.sittingOut}${edit.bossName}`
    : `${ROLE_NAME[role]}${COPY.on}${edit.bossName}`;

  return {
    ariaLabel: `${COPY.changePrefix}${player.name}`,
    title: isSwap ? COPY.swapPlaces : player.name,
    subtitle: isSwap ? COPY.swapWithOther : place,
    onClose: () => {
      edit.setMenu(null);
    },
    scope: isLeaderMove ? scopeOf(edit) : null,
    isPending: options.isPending,
    isError: options.isError,
    emptyText: emptyTextOf(
      options.data !== undefined && list.length === 0 && !isAside,
      isSwap
    ),
    rows,
    swap:
      isLeaderMove && !isAside
        ? {
            onSelect: () => {
              edit.setSwapFrom(id);
              edit.setMenu(null);
            }
          }
        : null,
    tentative: isLeaderMove
      ? {
          title: isMaybe ? COPY.markSure : COPY.markTentative,
          hint: isMaybe ? COPY.markSureHint : COPY.markTentativeHint,
          onSelect: () => {
            setTentative.mutate([edit.raidId, id, !isMaybe], {
              onSuccess: () => {
                edit.setMenu(null);
              }
            });
          }
        }
      : null,
    standby: isLeaderMove
      ? standbyOf(player, (standby) => {
          setStandby.mutate([edit.raidId, id, standby], {
            onSuccess: () => {
              edit.setMenu(null);
            }
          });
        })
      : null,
    remove: removeOf(edit, player, isLeaderMove),
    profile:
      profile !== undefined && !isSwap
        ? {
            to: playerPath(profile),
            title: `${COPY.openPrefix}${player.name}${COPY.profileSuffix}`
          }
        : null
  };
}

// A leader puts a player on standby, or brings back one they put there. A player who waits because the raid is full has nothing to move.
function standbyOf(
  player: ILineUpMenuProps["player"],
  set: (standby: boolean) => void
): ILineUpMenuView["standby"] {
  const isAside = player.aside === true;

  if (
    !isAside &&
    player.slots.every((slot) => slot === "out" || slot === null)
  ) {
    return null;
  }

  return {
    title: isAside ? COPY.fromStandby : COPY.toStandby,
    hint: isAside ? COPY.fromStandbyHint : COPY.toStandbyHint,
    onSelect: () => {
      set(!isAside);
    }
  };
}

// Taking the player out of the raid is offered beside their moves; the drawer it opens asks for the reason.
function removeOf(
  edit: ILineUpEdit,
  player: ILineUpMenuProps["player"],
  isLeaderMove: boolean
): ILineUpMenuView["remove"] {
  const { onRemove } = edit;

  if (!isLeaderMove || onRemove === undefined) {
    return null;
  }

  return {
    onSelect: () => {
      edit.setMenu(null);
      onRemove(player);
    }
  };
}

function scopeOf(edit: ILineUpEdit) {
  return {
    later: edit.later,
    onThisBoss: () => {
      edit.setLater(false);
    },
    onLaterBosses: () => {
      edit.setLater(true);
    }
  };
}

function emptyTextOf(isEmpty: boolean, isSwap: boolean): string | null {
  if (!isEmpty) {
    return null;
  }

  return isSwap ? COPY.cannotSwap : COPY.noMoves;
}

// Clicking outside the menu, or pressing Escape, closes it.
function useMenuDismiss(setMenu: ILineUpEdit["setMenu"]) {
  useEffect(() => {
    const onMouseDown = (event: MouseEvent) => {
      if (!isInsideMenuArea(event.target)) {
        setMenu(null);
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenu(null);
      }
    };

    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [setMenu]);
}
