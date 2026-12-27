import { useMutation } from "@tanstack/react-query";

import { PRESS_DEMO_COPY, SLOW_MS } from "@/lib/stories/PressDemo.constants";
import type { PressDemoKind } from "@/lib/stories/PressDemo.types";
import { waitFor, waitForever } from "@/lib/stories/PressDemo.wait";

async function failSlowly(): Promise<void> {
  await waitFor(SLOW_MS);

  throw new Error(PRESS_DEMO_COPY.failed);
}

async function doneAtOnce(): Promise<void> {
  // nothing to wait for
}

function requestOf(kind: PressDemoKind): Promise<void> {
  if (kind === "instant") {
    return doneAtOnce();
  }

  if (kind === "fails") {
    return failSlowly();
  }

  if (kind === "stuck") {
    return waitForever();
  }

  return waitFor(SLOW_MS);
}

/** A real TanStack mutation with a timer for a server, so a story's control follows it as it does in the app. */
export function useDemoSave(kind: PressDemoKind) {
  return useMutation({ mutationFn: () => requestOf(kind) });
}
