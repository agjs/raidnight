import type { IBossRequest } from "@/lib/raid/Raid.types";

export interface IBossRequestLineProps {
  request: IBossRequest;
  bossName: string;
}

export interface IBossRequestLineView {
  whoNote: string;
  replacesName: string | null;
}
