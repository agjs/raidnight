import { useCallback, useContext, useEffect, useState } from "react";

import {
  NOTE_MS,
  NOTE_WITH_ACTION_MS
} from "@/components/ui/Toast/Toast.constants";
import { ToastContext } from "@/components/ui/Toast/Toast.context";
import type {
  IToastNote,
  IToastShow,
  IToastView
} from "@/components/ui/Toast/Toast.types";

/** The show function from the nearest provider. */
export function useToast(): IToastShow {
  return useContext(ToastContext);
}

/**
 * The message on screen. A new message replaces the old one, and a message clears itself after a while.
 */
export function useToastNote(): { show: IToastShow; view: IToastView } {
  const [note, setNote] = useState<IToastNote | null>(null);

  const show = useCallback<IToastShow>((text, action) => {
    setNote({ text, action });
  }, []);

  const clear = useCallback(() => {
    setNote(null);
  }, []);

  useEffect(() => {
    if (note === null) {
      return undefined;
    }

    const duration = note.action === undefined ? NOTE_MS : NOTE_WITH_ACTION_MS;
    const timer = setTimeout(clear, duration);

    return () => {
      clearTimeout(timer);
    };
  }, [note, clear]);

  const onAction = useCallback(() => {
    note?.action?.run();
    clear();
  }, [note, clear]);

  return {
    show,
    view: {
      hidden: note === null,
      text: note?.text ?? "",
      action: note?.action ?? null,
      onAction
    }
  };
}
