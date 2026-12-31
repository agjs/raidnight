import type { DragEvent } from "react";

import { cn } from "@/lib/classnames/cn";

import type {
  IDropZoneProps,
  IDropZoneView
} from "@/features/raid/components/DropZone/DropZone.types";

/** Null when the line-up is not being edited: the section is then an ordinary block. */
export function useDropZone({
  edit,
  target,
  zoneKey,
  className
}: IDropZoneProps): IDropZoneView | null {
  if (edit?.active !== true) {
    return null;
  }

  return {
    className: cn(
      className,
      // the box is always there, so picking a player up moves nothing: only its outline shows
      "-mx-2 mb-[10px] rounded-[12px] px-2 py-2 [transition:background_.12s,box-shadow_.12s] [&>div:last-child]:mb-0",
      edit.drag !== null && "shadow-[inset_0_0_0_1px_var(--color-hairline)]",
      edit.drag !== null &&
        edit.over === zoneKey &&
        "bg-[rgba(213,183,119,.07)] shadow-[inset_0_0_0_1px_var(--color-brass)]"
    ),
    onDragOver: (event: DragEvent) => {
      if (edit.drag === null) {
        return;
      }

      event.preventDefault();

      if (edit.over !== zoneKey) {
        edit.setOver(zoneKey);
      }
    },
    onDrop: (event: DragEvent) => {
      event.preventDefault();
      edit.drop(target);
    }
  };
}
