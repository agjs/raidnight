import type { ReactNode } from "react";

/** A button at the end of the message, such as Undo. The message then stays longer. */
export interface IToastAction {
  label: string;
  run: () => void;
}

/** Shows a message, with an optional action at its end. */
export type IToastShow = (text: string, action?: IToastAction) => void;

export interface IToastNote {
  text: string;
  action?: IToastAction;
}

export interface IToastProviderProps {
  children: ReactNode;
}

/** What the message box draws. When nothing is shown, it is hidden. */
export interface IToastView {
  hidden: boolean;
  text: string;
  action: IToastAction | null;
  onAction: () => void;
}
