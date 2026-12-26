import type { ReactNode } from "react";

export interface IDialogProps {
  labelledBy: string;
  onClose: () => void;
  children: ReactNode;
}

export interface IDrawerHeadProps {
  /** The drawer's `h2`, and what sits beside or under it. */
  children: ReactNode;
}

export interface IDrawerFootProps {
  /** The drawer's actions. */
  children: ReactNode;
}
