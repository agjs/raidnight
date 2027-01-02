/**
 * The editor for a formatted text: one framed writing area with its tools along the top. Paragraphs, bullet and
 * numbered lists, bold and italic. Load it lazily: it is large.
 */
import { EditorContent } from "@tiptap/react";

import { cn } from "@/lib/classnames/cn";

import {
  COPY,
  EDITOR_ROOM
} from "@/components/core/RichTextEditor/RichTextEditor.constants";
import { useRichTextEditor } from "@/components/core/RichTextEditor/RichTextEditor.hooks";
import type { IRichTextEditorProps } from "@/components/core/RichTextEditor/RichTextEditor.types";
import { hasNode } from "@/components/core/RichTextEditor/RichTextEditor.utils";
import { RichTextToolButton } from "@/components/core/RichTextToolButton/index";

const RICH_TEXT_EDIT =
  "border border-rule rounded-[12px] bg-panel overflow-hidden transition-[border-color] duration-[120ms] focus-within:border-rule-strong [&_.ProseMirror]:max-w-none [&_.ProseMirror]:outline-none [&_.ProseMirror_p.is-editor-empty:first-child]:before:float-left [&_.ProseMirror_p.is-editor-empty:first-child]:before:h-0 [&_.ProseMirror_p.is-editor-empty:first-child]:before:text-dim [&_.ProseMirror_p.is-editor-empty:first-child]:before:pointer-events-none [&_.ProseMirror_p.is-editor-empty:first-child]:before:content-[attr(data-placeholder)]";
const RICH_TEXT_TOOLS =
  "flex items-center gap-0.5 px-2 py-1.5 border-b border-hairline bg-card";
const RT_SEP = "w-px h-[18px] mx-1.5 bg-rule";
const RICH_TEXT_FOOT =
  "flex justify-end gap-2 px-3 py-2.5 border-t border-hairline bg-card";

export function RichTextEditor({ actions, ...props }: IRichTextEditorProps) {
  const session = useRichTextEditor(props);

  if (session === null) {
    return null;
  }

  const { editor, tools, commands } = session;

  return (
    <div className={cn(RICH_TEXT_EDIT, EDITOR_ROOM[props.size])}>
      <div className={RICH_TEXT_TOOLS} role='toolbar' aria-label={COPY.toolbar}>
        <RichTextToolButton
          icon='bold'
          label={COPY.bold}
          active={tools.bold}
          onRun={commands.toggleBold}
        />
        <RichTextToolButton
          icon='italic'
          label={COPY.italic}
          active={tools.italic}
          onRun={commands.toggleItalic}
        />
        <i className={RT_SEP} aria-hidden='true' />
        <RichTextToolButton
          icon='bullets'
          label={COPY.bulletList}
          active={tools.bullets}
          onRun={commands.toggleBulletList}
        />
        <RichTextToolButton
          icon='numbers'
          label={COPY.numberedList}
          active={tools.numbers}
          onRun={commands.toggleOrderedList}
        />
        <i className={RT_SEP} aria-hidden='true' />
        <RichTextToolButton
          icon='undo'
          label={COPY.undo}
          active={false}
          disabled={!tools.canUndo}
          onRun={commands.undo}
        />
        <RichTextToolButton
          icon='redo'
          label={COPY.redo}
          active={false}
          disabled={!tools.canRedo}
          onRun={commands.redo}
        />
      </div>
      <EditorContent editor={editor} />
      {/* the editor's own actions close it: at its foot, where the writing ends */}
      {hasNode(actions) && <div className={RICH_TEXT_FOOT}>{actions}</div>}
    </div>
  );
}

export default RichTextEditor;
