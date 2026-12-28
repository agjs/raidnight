import type { ChangeEvent } from "react";

import type { IRaidInfo } from "@/lib/raid/Raid.types";

export interface IRemovePlayerDialogProps {
  raid: Pick<IRaidInfo, "id" | "name" | "date" | "start">;
  player: { id: string; name: string };
  onClose: () => void;
}

/** Everything the drawer shows, already worked out by the hook. */
export interface IRemovePlayerDialogView {
  title: string;
  raidLine: string;
  reason: string;
  onReasonChange: (event: ChangeEvent<HTMLTextAreaElement>) => void;
  onConfirm: () => void;
  onClose: () => void;
}

export interface IRemovePlayerDialogViewProps {
  view: IRemovePlayerDialogView;
}
