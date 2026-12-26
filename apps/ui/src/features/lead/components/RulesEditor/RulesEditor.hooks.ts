import { useEditor, useEditorState } from "@tiptap/react";

import { PROSE_CLASS } from "@/features/lead/Lead.constants";
import { EDITOR_LABEL } from "@/features/lead/components/RulesEditor/RulesEditor.constants";
import type {
  IRulesEditorCommands,
  IRulesEditorProps
} from "@/features/lead/components/RulesEditor/RulesEditor.types";
import {
  emptyRulesDoc,
  isRulesDoc,
  rulesExtensions,
  toolState
} from "@/features/lead/components/RulesEditor/RulesEditor.utils";

/**
 * The editor and what its toolbar needs. Saves each change as the document it now holds.
 */
export function useRulesEditor(
  props: Pick<IRulesEditorProps, "initial" | "onChange">
) {
  const { initial, onChange } = props;

  const editor = useEditor({
    extensions: rulesExtensions(),
    content: initial ?? emptyRulesDoc(),
    autofocus: "end",
    editorProps: {
      attributes: { class: PROSE_CLASS, "aria-label": EDITOR_LABEL }
    },
    onUpdate: ({ editor: current }) => {
      const json: unknown = current.getJSON();

      if (isRulesDoc(json)) {
        onChange(json);
      }
    }
  });

  const tools = useEditorState({
    editor,
    selector: ({ editor: current }) => toolState(current)
  });

  if (tools === null) {
    return null;
  }

  const commands: IRulesEditorCommands = {
    toggleBold: () => {
      editor.chain().focus().toggleBold().run();
    },
    toggleItalic: () => {
      editor.chain().focus().toggleItalic().run();
    },
    toggleBulletList: () => {
      editor.chain().focus().toggleBulletList().run();
    },
    toggleOrderedList: () => {
      editor.chain().focus().toggleOrderedList().run();
    },
    undo: () => {
      editor.chain().focus().undo().run();
    },
    redo: () => {
      editor.chain().focus().redo().run();
    }
  };

  return { editor, tools, commands };
}
