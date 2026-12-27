/**
 * The line under a story's control: how many times its handler ran and how the action ended. A press the control
 * ignored does not raise the count.
 */
import type { IPressDemo } from "@/lib/stories/PressDemo.types";

interface IPressNoteProps {
  demo: IPressDemo;
}

export function PressNote({ demo }: IPressNoteProps) {
  return (
    <p className='m-0 mt-2 text-[12.5px] text-dim' role='status'>
      {demo.note}
    </p>
  );
}
