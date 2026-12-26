import { useDropZone } from "@/features/raid/components/DropZone/DropZone.hooks";
import type { IDropZoneProps } from "@/features/raid/components/DropZone/DropZone.types";

/** A section a dragged player can be dropped into: a role, the sitting-out row, or an in-game group. */
export function DropZone(props: IDropZoneProps) {
  const zone = useDropZone(props);
  const { className, children } = props;

  if (zone === null) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div
      className={zone.className}
      onDragOver={zone.onDragOver}
      onDrop={zone.onDrop}
    >
      {children}
    </div>
  );
}

export default DropZone;
