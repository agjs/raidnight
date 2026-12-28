import type { IGearStep, IRaidInfo } from "@/lib/raid/Raid.types";

export interface IGearBarDialogProps {
  raid: Pick<IRaidInfo, "id" | "name" | "date" | "start">;
  /** The score of the step the raid's bar stands on now; null for none. */
  current: number | null;
  onClose: () => void;
}

/** Everything the drawer shows, already worked out by the hook. */
export interface IGearBarDialogView {
  raidLine: string;
  /** Empty until the steps are read. */
  steps: IGearStep[];
  value: number | null;
  onChange: (score: number | null) => void;
  isSaveDisabled: boolean;
  onSave: () => void;
  onClose: () => void;
}

export interface IGearBarDialogViewProps {
  view: IGearBarDialogView;
}
