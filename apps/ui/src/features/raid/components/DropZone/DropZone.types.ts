import type { DragEvent, ReactNode } from "react";

import type {
  DropTarget,
  ILineUpEdit
} from "@/features/raid/components/LineUp/LineUpEdit.types";

export interface IDropZoneProps {
  edit: ILineUpEdit | null;
  target: DropTarget;
  zoneKey: string;
  className?: string;
  children: ReactNode;
}

export interface IDropZoneView {
  className: string;
  onDragOver: (event: DragEvent) => void;
  onDrop: (event: DragEvent) => void;
}
