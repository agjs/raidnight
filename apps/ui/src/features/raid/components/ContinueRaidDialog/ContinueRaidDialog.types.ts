import type { IStartOptions } from "@/lib/raid/Raid.types";

export interface IContinueRaidDialogProps {
  raid: { id: string; name: string };
  /** The raid is still being played: planning its next night ends it. */
  live: boolean;
  onClose: () => void;
}

/** What the leader has changed so far. Undefined: nothing yet, so what the server suggests stands. */
export interface IContinueDraft {
  down: number[] | undefined;
  startsAt: number | null | undefined;
}

export interface IContinueBoss {
  position: number;
  name: string;
  isDown: boolean;
  onToggle: () => void;
}

export interface IContinueRaidDialogView {
  title: string;
  /** When the raid resets. Null until it is known. */
  reset: string | null;
  bosses: IContinueBoss[];
  /** Null while it loads, and when no evening is left. */
  time: {
    options: IStartOptions;
    value: number | null;
    onChange: (start: number | null) => void;
  } | null;
  /** Why the raid cannot be continued the way it stands. */
  problem: string | null;
  isEndNoteShown: boolean;
  submitLabel: string;
  isSubmitDisabled: boolean;
  onSubmit: () => void;
  onClose: () => void;
}

export interface IContinueRaidDialogViewProps {
  view: IContinueRaidDialogView;
}

/** The decision as it stands: the server's suggestion with the leader's changes over it. */
export interface IContinueChoice {
  down: number[];
  startsAt: number | null;
}
