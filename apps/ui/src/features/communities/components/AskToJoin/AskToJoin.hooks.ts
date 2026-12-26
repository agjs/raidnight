import { useState } from "react";
import type { ChangeEvent } from "react";

import { useToast } from "@/components/ui/Toast/index";

import { useAskToJoinMutation } from "@/features/communities/Communities.mutations";
import type {
  IAskToJoinProps,
  IAskToJoinView
} from "@/features/communities/components/AskToJoin/AskToJoin.types";
import {
  messageOrNull,
  requestSentToast
} from "@/features/communities/components/AskToJoin/AskToJoin.utils";

export function useAskToJoin(props: IAskToJoinProps): IAskToJoinView {
  const ask = useAskToJoinMutation();
  const toast = useToast();
  const [message, setMessage] = useState("");

  const onMessageChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(event.target.value);
  };

  const onSend = () => {
    ask.mutate([props.communitySlug, messageOrNull(message)], {
      onSuccess: () => {
        toast(requestSentToast(props.communityName));
        props.onClose();
      }
    });
  };

  return {
    communityName: props.communityName,
    message,
    onMessageChange,
    isSending: ask.isPending,
    errorMessage: ask.error === null ? null : ask.error.message,
    onSend,
    onCancel: props.onClose
  };
}
