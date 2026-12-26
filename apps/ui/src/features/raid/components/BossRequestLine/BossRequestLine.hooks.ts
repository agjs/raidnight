import type { IBossRequest } from "@/lib/raid/Raid.types";

import type { IBossRequestLineView } from "@/features/raid/components/BossRequestLine/BossRequestLine.types";
import { whoNote } from "@/features/raid/components/BossRequestLine/BossRequestLine.utils";

export function useBossRequestLine(
  request: IBossRequest
): IBossRequestLineView {
  return {
    whoNote: whoNote(request),
    replacesName: request.replacesName === "" ? null : request.replacesName
  };
}
