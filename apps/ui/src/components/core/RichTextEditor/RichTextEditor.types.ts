import type { ReactNode } from "react";

import type { IRichTextDoc } from "@/lib/rich-text/RichText.types";

export interface IRichTextEditorProps {
  initial: IRichTextDoc | null;
  /** What is written here, for a screen reader. */
  label: string;
  placeholder: string;
  /** The most characters it takes; the server counts them again. */
  maxLength: number;
  size: "page" | "field";
  onChange: (doc: IRichTextDoc) => void;
  /** The editor's own actions, shown at its foot. */
  actions?: ReactNode;
}

export interface IRichTextEditorCommands {
  toggleBold: () => void;
  toggleItalic: () => void;
  toggleBulletList: () => void;
  toggleOrderedList: () => void;
  undo: () => void;
  redo: () => void;
}

/** Which tools are on, and whether there is anything to undo or redo, re-read as the selection moves. */
export interface IRichTextToolState {
  bold: boolean;
  italic: boolean;
  bullets: boolean;
  numbers: boolean;
  canUndo: boolean;
  canRedo: boolean;
}
