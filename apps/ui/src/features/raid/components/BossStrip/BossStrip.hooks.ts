import type { IBossStripProps } from "@/features/raid/components/BossStrip/BossStrip.types";

/** The strip's boss list as it is drawn. */
export function useBossStrip({
  items
}: IBossStripProps): IBossStripProps["items"] {
  return items;
}
