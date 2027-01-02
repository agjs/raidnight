import { useCallPlayersMutation } from "@/lib/raid/Raid.call.mutations";
import { usePlayerCall } from "@/lib/raid/Raid.call.queries";

import { useToast } from "@/components/ui/Toast/index";

import type {
  ICallPlayersDialogProps,
  ICallPlayersDialogView
} from "@/features/raid/components/CallPlayersDialog/CallPlayersDialog.types";
import {
  askedText,
  missingText,
  submitText,
  whoText
} from "@/features/raid/components/CallPlayersDialog/CallPlayersDialog.utils";

export function useCallPlayersDialog({
  raid,
  onClose
}: ICallPlayersDialogProps): ICallPlayersDialogView {
  const { data: call } = usePlayerCall(raid.id);
  const ask = useCallPlayersMutation();
  const toast = useToast();
  const hasPlayers = call !== undefined && call.players > 0;

  const onSubmit = () => {
    ask.mutate([raid.id], {
      onSuccess: ({ asked }) => {
        toast(askedText(asked));
        onClose();
      },
      onError: (err) => {
        toast(err.message);
      }
    });
  };

  return {
    missing: call === undefined ? null : missingText(raid.name, call),
    who: call === undefined ? null : whoText(call),
    isHowShown: hasPlayers,
    submitLabel: submitText(call),
    isSubmitDisabled: !hasPlayers || ask.isPending,
    onSubmit,
    onClose
  };
}
