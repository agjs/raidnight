import type { IRaidInfo } from "@/lib/raid/Raid.types";

export interface ICallPlayersDialogProps {
  raid: IRaidInfo;
  onClose: () => void;
}

/** What the server says about asking: what is missing in words, and who would hear of it. */
export interface IPlayerCall {
  missing: string | null;
  players: number;
  /** Can play a missing role, and was asked a short while ago. */
  asked: number;
}

/** Everything the drawer shows, already worked out by the hook. */
export interface ICallPlayersDialogView {
  /** What the raid is missing; null until it is known. */
  missing: string | null;
  who: string | null;
  isHowShown: boolean;
  submitLabel: string;
  isSubmitDisabled: boolean;
  onSubmit: () => void;
  onClose: () => void;
}

export interface ICallPlayersDialogViewProps {
  view: ICallPlayersDialogView;
}
