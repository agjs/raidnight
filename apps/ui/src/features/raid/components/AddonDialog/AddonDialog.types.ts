import type { ChangeEvent } from "react";

import type { IRaidInfo } from "@/lib/raid/Raid.types";

import type { IAddonReportView } from "@/features/raid/Raid.types";

export interface IAddonDialogProps {
  raid: IRaidInfo;
  started: boolean;
  onClose: () => void;
  /** The report was saved. The drawer closes itself first. */
  onSaved: () => void;
}

export interface IAddonPlanCopy {
  isCopying: boolean;
  onCopy: () => void;
}

export interface IAddonReport {
  text: string;
  preview: IAddonReportView | null;
  errorMessage: string | null;
  isReadShown: boolean;
  isSaveShown: boolean;
  isReadDisabled: boolean;
  isSaveDisabled: boolean;
  onTextChange: (event: ChangeEvent<HTMLTextAreaElement>) => void;
  onRead: () => void;
  onSave: () => void;
}
