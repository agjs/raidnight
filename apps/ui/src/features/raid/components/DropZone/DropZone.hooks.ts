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
      "rounded-[12px] [transition:background_.12s,box-shadow_.12s]",
      edit.drag !== null &&
        "-mx-2 my-0 px-2 pt-0 pb-2 shadow-[inset_0_0_0_1px_var(--color-hairline)]",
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
