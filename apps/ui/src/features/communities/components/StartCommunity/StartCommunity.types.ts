import type { ChangeEvent } from "react";

export interface IStartCommunityProps {
  onClose: () => void;
}

export interface IStartCommunityView {
  name: string;
  onNameChange: (event: ChangeEvent<HTMLInputElement>) => void;
  addressReady: boolean;
  addressSlug: string;
  canSubmit: boolean;
  startName: string;
  isCreating: boolean;
  errorMessage: string | null;
  onSubmit: () => void;
  onCancel: () => void;
}
