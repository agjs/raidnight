import { useEditor, useEditorState } from "@tiptap/react";

import { PROSE_CLASS } from "@/lib/rich-text/RichText.constants";

import type {
  IRichTextEditorCommands,
  IRichTextEditorProps
} from "@/components/core/RichTextEditor/RichTextEditor.types";
import {
  emptyRichTextDoc,
  isRichTextDoc,
  richTextExtensions,
  toolState
} from "@/components/core/RichTextEditor/RichTextEditor.utils";

/**
 * The editor and what its toolbar needs. Saves each change as the document it now holds.
 */
export function useRichTextEditor(
  props: Omit<IRichTextEditorProps, "actions">
) {
  const { initial, label, placeholder, maxLength, size, onChange } = props;

  const editor = useEditor({
    extensions: richTextExtensions(placeholder, maxLength),
    content: initial ?? emptyRichTextDoc(),
    // a field of a form waits for its turn; the page that is only an editor starts in it
    autofocus: size === "page" ? "end" : false,
    editorProps: {
      attributes: { class: PROSE_CLASS, "aria-label": label }
    },
    onUpdate: ({ editor: current }) => {
      const json: unknown = current.getJSON();

      if (isRichTextDoc(json)) {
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

  const commands: IRichTextEditorCommands = {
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
