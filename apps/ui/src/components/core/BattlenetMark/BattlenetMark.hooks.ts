import type { IBattlenetMarkProps } from "@/components/core/BattlenetMark/BattlenetMark.types";

export interface IBattlenetMarkView {
  width: number;
  height: number;
}

/** The mark is square: the same size on both sides. */
export function useBattlenetMarkBox({
  size = 16
}: IBattlenetMarkProps): IBattlenetMarkView {
  return { width: size, height: size };
}
