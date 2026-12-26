import { type ChangeEvent, useState } from "react";

import { useMembers } from "@/lib/community/Community.queries";
import { classColour } from "@/lib/game/classes";

import { useToast } from "@/components/ui/Toast/index";

import { useSetHoldMutation } from "@/features/raid/Raid.holds.mutations";
import {
  COPY,
  SEARCH_FROM
} from "@/features/raid/components/HoldDialog/HoldDialog.constants";
import type {
  IHoldDialogProps,
  IHoldDialogView
} from "@/features/raid/components/HoldDialog/HoldDialog.types";
import {
  lostReservesText,
  membersMatching,
  membersWhoCanUse,
  whoIsToldText
} from "@/features/raid/components/HoldDialog/HoldDialog.utils";

export function useHoldDialog({
  raidId,
  item,
  confirmed,
  reservedCount,
  onClose
}: IHoldDialogProps): IHoldDialogView {
  const { data: members = [] } = useMembers();
  const setHold = useSetHoldMutation();
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [reason, setReason] = useState("");

  const usable = membersWhoCanUse(members, item);
  const chosen = members.find((member) => member.id === playerId);

  const options = membersMatching(usable, query).map((member) => {
    const isChosen = member.id === playerId;

    return {
      id: member.id,
      name: member.name,
      cls: member.cls,
      colour: classColour(member.cls),
      standing: member.standing,
      isChosen,
      onSelect: () => {
        setPlayerId(member.id);
      }
    };
  });

  const onSubmit = () => {
    if (chosen === undefined) {
      return;
    }

    const trimmed = reason.trim();

    setHold.mutate(
      [raidId, item.id, chosen.id, trimmed === "" ? null : trimmed],
      {
        onSuccess: () => {
          toast(`${item.name} ${COPY.isHeldFor} ${chosen.name}.`);
          onClose();
        }
      }
    );
  };

  return {
    options,
    hasNoMatch: options.length === 0,
    isSomeExcluded: usable.length < members.length,
    usableCount: usable.length,
    isSearchShown: usable.length > SEARCH_FROM,
    query,
    reason,
    note: `${whoIsToldText(confirmed)} ${lostReservesText(reservedCount)}`,
    errorMessage: setHold.error?.message ?? null,
    isSubmitDisabled: chosen === undefined || setHold.isPending,
    submitLabel:
      chosen === undefined ? COPY.title : `${COPY.holdFor} ${chosen.name}`,
    onQueryChange: (event: ChangeEvent<HTMLInputElement>) => {
      setQuery(event.target.value);
    },
    onReasonChange: (event: ChangeEvent<HTMLInputElement>) => {
      setReason(event.target.value);
    },
    onSubmit
  };
}
