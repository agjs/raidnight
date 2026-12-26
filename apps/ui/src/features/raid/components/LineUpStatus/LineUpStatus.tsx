// How this line-up behaves right now, in one line, for whoever wonders why it changed or did not.
import { useLineUpStatus } from "@/features/raid/components/LineUpStatus/LineUpStatus.hooks";
import type { ILineUpStatusProps } from "@/features/raid/components/LineUpStatus/LineUpStatus.types";

export function LineUpStatus(props: ILineUpStatusProps) {
  const text = useLineUpStatus(props);

  if (text === null) {
    return null;
  }

  return <p className='mt-[18px] mb-0 text-[13px] text-dim'>{text}</p>;
}

export default LineUpStatus;
