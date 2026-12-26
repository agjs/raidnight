import type { IBossRequest } from "@/lib/raid/Raid.types";

import { COPY } from "@/features/raid/components/BossRequestLine/BossRequestLine.constants";

export function whoNote({ mine, onBench }: IBossRequest): string {
  if (mine) {
    return COPY.you;
  }

  return onBench ? COPY.onBench : "";
}
