/**
 * "My raid times": the usual days, edited in a dialog. Each change saves on its own.
 */
import { AvailabilityEditor } from "@/components/core/AvailabilityEditor/index";
import { Button } from "@/components/ui/Button/index";
import { Dialog, DrawerFoot } from "@/components/ui/Dialog/index";
import { Icon } from "@/components/ui/Icon/index";

import { COPY } from "@/features/raid/components/WeekGrid/WeekGrid.constants";
import { useWeekTimesTitleId } from "@/features/raid/components/WeekTimesDialog/WeekTimesDialog.hooks";
import type { IWeekTimesDialogProps } from "@/features/raid/components/WeekTimesDialog/WeekTimesDialog.types";

export function WeekTimesDialog({ usual, onClose }: IWeekTimesDialogProps) {
  const titleId = useWeekTimesTitleId();

  return (
    <Dialog labelledBy={titleId} onClose={onClose}>
      <header className='mb-[22px] flex flex-none items-center gap-4 pr-10'>
        <div>
          <h2
            id={titleId}
            className='my-0 p-0 text-[28px] leading-[1.1] tracking-[-.03em]'
          >
            {COPY.myRaidTimes}
          </h2>
          <p className='mt-1 mb-0 text-[16px] leading-[1.6] text-muted'>
            {COPY.timesSubtitle}
          </p>
        </div>
      </header>
      <AvailabilityEditor usual={usual} />
      <DrawerFoot>
        <Button onClick={onClose}>
          <Icon name='tick' />
          {COPY.done}
        </Button>
      </DrawerFoot>
    </Dialog>
  );
}

export default WeekTimesDialog;
