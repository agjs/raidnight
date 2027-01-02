import type { DragEvent } from "react";

import { cn } from "@/lib/classnames/cn";

import type { ITeamGroupProps } from "@/features/raid/components/TeamGroup/TeamGroup.types";

export function useTeamGroup({ spot, group, open, edit }: ITeamGroupProps) {
  const key = `${spot}-${group ?? "any"}`;
  const isHolding = edit?.isDragging === true;
  const isOver = isHolding && edit.over === key;

  return {
    openKeys: Array.from(
      { length: open },
      (_, index) => `open-${String(index)}`
    ),
    className: cn(
      "-mx-2 mb-2 rounded-[12px] px-2 py-2 [transition:background_.12s,box-shadow_.12s] last:mb-0",
      isHolding && "shadow-[inset_0_0_0_1px_var(--color-hairline)]",
      isOver &&
        "bg-[rgba(213,183,119,.07)] shadow-[inset_0_0_0_1px_var(--color-brass)]"
    ),
    gridClass: cn(
      "grid grid-cols-2 gap-x-2 gap-y-1.5",
      group === null && "min-[700px]:grid-cols-4"
    ),
    onDragOver: (event: DragEvent) => {
      if (!isHolding) {
        return;
      }

      event.preventDefault();

      if (edit.over !== key) {
        edit.setOver(key);
      }
    },
    onDrop: (event: DragEvent) => {
      event.preventDefault();
      edit?.onPut(spot, group ?? undefined);
    },
    onFill:
      edit === null || spot === "aside"
        ? undefined
        : () => {
            edit.onFill(spot, group);
          }
  };
}
