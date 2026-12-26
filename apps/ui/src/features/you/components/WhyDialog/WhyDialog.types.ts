import type { IDecision } from "@/features/you/You.types";

export interface IWhyDialogProps {
  decision: IDecision;
  onClose: () => void;
}

export interface IWhyDialogNumberView {
  label: string;
  value: string;
}

export interface IWhyDialogView {
  title: string;
  paragraphs: string[];
  statusText: string | null;
  numbers: IWhyDialogNumberView[];
  hasNumbers: boolean;
  onClose: () => void;
}
