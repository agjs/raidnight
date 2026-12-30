/**
 * "My raid times": the usual days, edited in a drawer. Each change saves on its own. Under them, single
 * days away. Opened from the Raids page, the account menu and the account page.
 */
import { AvailabilityEditor } from "@/components/core/AvailabilityEditor/index";
import { DaysAway } from "@/components/core/DaysAway/index";
import { COPY } from "@/components/core/RaidTimesDialog/RaidTimesDialog.constants";
import { useRaidTimesTitleId } from "@/components/core/RaidTimesDialog/RaidTimesDialog.hooks";
import type { IRaidTimesDialogProps } from "@/components/core/RaidTimesDialog/RaidTimesDialog.types";
import { Button } from "@/components/ui/Button/index";
import { Dialog, DrawerFoot } from "@/components/ui/Dialog/index";
import { Icon } from "@/components/ui/Icon/index";

export function RaidTimesDialog({ usual, onClose }: IRaidTimesDialogProps) {
  const titleId = useRaidTimesTitleId();

  return (
    <Dialog labelledBy={titleId} onClose={onClose}>
      <header className='mb-[22px] flex flex-none items-center gap-4 pr-10'>
        <div>
          <h2
            id={titleId}
            className='my-0 p-0 text-[28px] leading-[1.1] tracking-[-.03em]'
          >
            {COPY.title}
          </h2>
          <p className='mt-1 mb-0 text-[16px] leading-[1.6] text-muted'>
            {COPY.subtitle}
          </p>
        </div>
      </header>
      <AvailabilityEditor usual={usual} />
      <DaysAway />
      <DrawerFoot>
        <Button onClick={onClose}>
          <Icon name='tick' />
          {COPY.done}
        </Button>
      </DrawerFoot>
    </Dialog>
  );
}

export default RaidTimesDialog;
