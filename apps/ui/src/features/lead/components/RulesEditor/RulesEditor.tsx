/**
 * The editor for a rules document: one framed writing area with its tools along the top. Paragraphs, bullet and
 * numbered lists, bold and italic. Loaded only when an admin edits.
 */
import { EditorContent } from "@tiptap/react";

import { COPY } from "@/features/lead/components/RulesEditor/RulesEditor.constants";
import { useRulesEditor } from "@/features/lead/components/RulesEditor/RulesEditor.hooks";
import type { IRulesEditorProps } from "@/features/lead/components/RulesEditor/RulesEditor.types";
import { hasNode } from "@/features/lead/components/RulesEditor/RulesEditor.utils";
import { RulesToolButton } from "@/features/lead/components/RulesToolButton/index";

const RULES_EDIT =
  "max-w-[860px] border border-rule rounded-[12px] bg-panel overflow-hidden transition-[border-color] duration-[120ms] focus-within:border-rule-strong [&_.ProseMirror]:min-h-[300px] [&_.ProseMirror]:max-w-none [&_.ProseMirror]:pt-[18px] [&_.ProseMirror]:px-[22px] [&_.ProseMirror]:pb-[22px] [&_.ProseMirror]:outline-none [&_.ProseMirror_p.is-editor-empty:first-child]:before:float-left [&_.ProseMirror_p.is-editor-empty:first-child]:before:h-0 [&_.ProseMirror_p.is-editor-empty:first-child]:before:text-dim [&_.ProseMirror_p.is-editor-empty:first-child]:before:pointer-events-none [&_.ProseMirror_p.is-editor-empty:first-child]:before:content-[attr(data-placeholder)]";
const RULES_TOOLS =
  "flex items-center gap-0.5 px-2 py-1.5 border-b border-hairline bg-card";
const RT_SEP = "w-px h-[18px] mx-1.5 bg-rule";
const RULES_FOOT =
  "flex justify-end gap-2 px-3 py-2.5 border-t border-hairline bg-card";

export function RulesEditor({ initial, onChange, actions }: IRulesEditorProps) {
  const session = useRulesEditor({ initial, onChange });

  if (session === null) {
    return null;
  }

  const { editor, tools, commands } = session;

  return (
    <div className={RULES_EDIT}>
      <div className={RULES_TOOLS} role='toolbar' aria-label={COPY.toolbar}>
        <RulesToolButton
          icon='bold'
          label={COPY.bold}
          active={tools.bold}
          onRun={commands.toggleBold}
        />
        <RulesToolButton
          icon='italic'
          label={COPY.italic}
          active={tools.italic}
          onRun={commands.toggleItalic}
        />
        <i className={RT_SEP} aria-hidden='true' />
        <RulesToolButton
          icon='bullets'
          label={COPY.bulletList}
          active={tools.bullets}
          onRun={commands.toggleBulletList}
        />
        <RulesToolButton
          icon='numbers'
          label={COPY.numberedList}
          active={tools.numbers}
          onRun={commands.toggleOrderedList}
        />
        <i className={RT_SEP} aria-hidden='true' />
        <RulesToolButton
          icon='undo'
          label={COPY.undo}
          active={false}
          disabled={!tools.canUndo}
          onRun={commands.undo}
        />
        <RulesToolButton
          icon='redo'
          label={COPY.redo}
          active={false}
          disabled={!tools.canRedo}
          onRun={commands.redo}
        />
      </div>
      <EditorContent editor={editor} />
      {/* the editor's own actions close it: at its foot, where the writing ends */}
      {hasNode(actions) && <div className={RULES_FOOT}>{actions}</div>}
    </div>
  );
}

export default RulesEditor;
