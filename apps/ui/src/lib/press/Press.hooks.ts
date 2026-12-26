import {
  useCallback,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore
} from "react";
import type { MouseEvent, MouseEventHandler } from "react";

import { QueryClientContext } from "@tanstack/react-query";

import type { IPress, PressPhase } from "@/lib/press/Press.types";
import { browserPressDeps, createPress } from "@/lib/press/Press.utils";

function idlePhase(): PressPhase {
  return "idle";
}

/**
 * For every control that is pressed. It runs the control's `onClick` and follows what that started (see
 * `createPress`), so no screen has to pass a pending flag down: a second press is ignored at once, and `spinning`
 * turns true if the press lasts. `loading` is for the few cases a press cannot see for itself.
 * Outside a query client (a test, a story) it follows only a promise the handler returns.
 */
export function usePress<T extends HTMLElement>(
  onClick: MouseEventHandler<T> | undefined,
  loading = false
): IPress<T> {
  const client = useContext(QueryClientContext);
  const [store] = useState(() => createPress(browserPressDeps()));
  const phase = useSyncExternalStore(store.subscribe, store.phase, idlePhase);

  useEffect(() => store.dispose, [store]);

  const onPress = useCallback(
    (event: MouseEvent<T>) => {
      const cache = client?.getMutationCache() ?? null;
      const ran = store.press(() => onClick?.(event), cache);

      // a link cannot be disabled: its second click is stopped here
      if (!ran) {
        event.preventDefault();
      }
    },
    [client, onClick, store]
  );

  return { spinning: loading || phase === "spinning", onPress };
}
