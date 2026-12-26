import type { ChangeEvent } from "react";

export interface IAskToJoinProps {
  communityName: string;
  communitySlug: string;
  onClose: () => void;
}

export interface IAskToJoinView {
  communityName: string;
  message: string;
  onMessageChange: (event: ChangeEvent<HTMLTextAreaElement>) => void;
  isSending: boolean;
  errorMessage: string | null;
  onSend: () => void;
  onCancel: () => void;
}
