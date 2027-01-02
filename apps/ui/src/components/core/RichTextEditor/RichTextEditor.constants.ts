export const COPY = {
  toolbar: "Text tools",
  bold: "Bold",
  italic: "Italic",
  bulletList: "Bullet list",
  numberedList: "Numbered list",
  undo: "Undo",
  redo: "Redo"
} as const;

/** The room to write in: a whole page of its own, or one field of a form. */
export const EDITOR_ROOM = {
  page: "max-w-[860px] [&_.ProseMirror]:min-h-[300px] [&_.ProseMirror]:pt-[18px] [&_.ProseMirror]:px-[22px] [&_.ProseMirror]:pb-[22px]",
  field:
    "[&_.ProseMirror]:min-h-[104px] [&_.ProseMirror]:px-4 [&_.ProseMirror]:py-3 [&_.ProseMirror]:text-[15px]"
} as const;
