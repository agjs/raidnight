import { useCallback, useState } from "react";

import { PRESS_DEMO_COPY, SLOW_MS } from "@/lib/stories/PressDemo.constants";
import { useDemoSave } from "@/lib/stories/PressDemo.queries";
import type {
  IPressDemo,
  PressDemoKind,
  PressDemoStatus
} from "@/lib/stories/PressDemo.types";
import { waitFor } from "@/lib/stories/PressDemo.wait";

/**
 * The action behind a story's control. `onSaved` runs when the action is done, so a switch or a choice changes
 * only then. The control is told nothing: it finds the mutation (or the promise) by itself.
 */
export function usePressDemo(
  kind: PressDemoKind,
  onSaved?: () => void
): IPressDemo {
  const save = useDemoSave(kind);
  const [runs, setRuns] = useState(0);
  const [waited, setWaited] = useState<PressDemoStatus>("idle");

  const onPress = useCallback((): unknown => {
    setRuns((count) => count + 1);

    if (kind !== "promise") {
      save.mutate(undefined, { onSuccess: onSaved });

      return undefined;
    }

    setWaited("pending");

    return waitFor(SLOW_MS).then(() => {
      setWaited("success");
      onSaved?.();
    });
  }, [kind, onSaved, save]);

  const status = kind === "promise" ? waited : save.status;

  return {
    onPress,
    runs,
    status,
    note: `${PRESS_DEMO_COPY.ran} ${String(runs)}×, ${PRESS_DEMO_COPY[status]}`
  };
}
