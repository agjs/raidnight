import { Link } from "react-router-dom";

import { Mark } from "@/components/ui/Mark/index";

import { useNextRaid } from "@/features/you/components/NextRaid/NextRaid.hooks";
import type { INextRaidProps } from "@/features/you/components/NextRaid/NextRaid.types";

const ITEM =
  "relative flex items-center gap-3 m-0 w-full min-h-[60px] py-3 px-1 [font:inherit] text-left no-underline text-fg-soft bg-transparent border-0 border-b border-hairline rounded-none cursor-pointer last:border-b-0 hover:bg-panel hover:border-b-rule-strong";

export function NextRaid(props: INextRaidProps) {
  const view = useNextRaid(props);

  return (
    <Link className={ITEM} to={view.to}>
      <span className='min-w-0 flex-1'>
        <b className='block text-[15px] leading-[1.25] font-bold [overflow-wrap:anywhere] text-fg'>
          {view.name}
        </b>
        <small className='mt-px block text-[13px] text-dim'>{view.when}</small>
      </span>
      <span className='ml-auto flex-none text-right'>
        <Mark tone={view.markTone}>{view.markText}</Mark>
        <small className='mt-px block text-[13px] text-dim'>
          {view.reservesLine}
        </small>
      </span>
    </Link>
  );
}

export default NextRaid;
