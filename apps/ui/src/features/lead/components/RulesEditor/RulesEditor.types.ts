import type { ReactNode } from "react";

import type { IRulesDoc } from "@/features/lead/Lead.types";

export interface IRulesEditorProps {
  initial: IRulesDoc | null;
  onChange: (doc: IRulesDoc) => void;
  /** The editor's own actions, shown at its foot. */
  actions?: ReactNode;
}

export interface IRulesEditorCommands {
  toggleBold: () => void;
  toggleItalic: () => void;
  toggleBulletList: () => void;
  toggleOrderedList: () => void;
  undo: () => void;
  redo: () => void;
}

/** Which tools are on, and whether there is anything to undo or redo, re-read as the selection moves. */
export interface IRulesToolState {
  bold: boolean;
  italic: boolean;
  bullets: boolean;
  numbers: boolean;
  canUndo: boolean;
  canRedo: boolean;
}
