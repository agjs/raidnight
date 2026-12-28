import { useToast } from "@/components/ui/Toast/index";

import {
  useRemindReservesMutation,
  useSetReserveLockMutation
} from "@/features/raid/Raid.loot.mutations";
import { COPY } from "@/features/raid/components/PicksPanel/PicksPanel.constants";
import type {
  IPicksPanelProps,
  IPicksPanelView
} from "@/features/raid/components/PicksPanel/PicksPanel.types";
import {
  cardFoot,
  pickedRows,
  suggestedRows
} from "@/features/raid/components/PicksPanel/PicksPanel.utils";

export function usePicksPanel({
  plan,
  loot,
  reserves,
  isLeader,
  inLootTab,
  onPickFromLoot,
  leaderExtra,
  leaderTools = true
}: IPicksPanelProps): IPicksPanelView {
  const lock = useSetReserveLockMutation();
  const remind = useRemindReservesMutation();
  const toast = useToast();
  const raidId = plan.raid.id;
  const picked = pickedRows(loot, reserves.picks);
  const suggested = inLootTab ? [] : suggestedRows(plan, loot, reserves);
  const playersTotal = plan.players.length;
  const isLeaderCardShown = leaderTools && playersTotal > 0;

  const emptyText = reserves.locked ? COPY.lockedEmpty : COPY.nothingYet;
  const isEmpty = picked.length === 0 && suggested.length === 0;

  const setLock = (locked: boolean) => {
    const done = locked
      ? `${COPY.lockedFor} ${plan.raid.name}.`
      : COPY.openAgain;

    lock.mutate([raidId, locked], {
      onSuccess: () => {
        toast(done);
      }
    });
  };

  return {
    card: {
      raidId,
      reserves,
      picked,
      suggested,
      emptyText: isEmpty ? emptyText : null,
      foot: cardFoot(
        plan.raid,
        reserves,
        inLootTab,
        picked.length > 0,
        plan.record !== null && plan.record !== undefined
      ),
      onPickFromLoot
    },
    isLeadingShown: isLeader && (isLeaderCardShown || Boolean(leaderExtra)),
    isLeaderCardShown,
    playersTotal,
    onRemind: () => {
      remind.mutate([raidId], {
        onSuccess: () => {
          toast(COPY.reminderSent);
        }
      });
    },
    onLock: () => {
      setLock(true);
    },
    onReopen: () => {
      setLock(false);
    }
  };
}
