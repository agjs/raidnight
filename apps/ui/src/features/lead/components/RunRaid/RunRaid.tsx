/*
 * Everything a leader does for one raid, in the order it happens, in a drawer opened from that raid's own page.
 * The same four steps as the Organize page.
 */
import { Button } from "@/components/ui/Button/index";
import { Dialog, DrawerFoot } from "@/components/ui/Dialog/index";
import { Icon } from "@/components/ui/Icon/index";

import { OrganizeRaidSteps } from "@/features/lead/components/OrganizeRaidOne/index";
import {
  COPY,
  TITLE_ID
} from "@/features/lead/components/RunRaid/RunRaid.constants";
import { useRunRaid } from "@/features/lead/components/RunRaid/RunRaid.hooks";
import type { IRunRaidProps } from "@/features/lead/components/RunRaid/RunRaid.types";

export function RunRaid({ onClose }: IRunRaidProps) {
  const view = useRunRaid();

  if (view === null) {
    return null;
  }

  return (
    <Dialog labelledBy={TITLE_ID} onClose={onClose}>
      <header className='mb-3 flex-none pr-10'>
        <h2
          id={TITLE_ID}
          className='my-0 p-0 text-[28px] leading-[1.1] tracking-[-.03em]'
        >
          {COPY.title}
        </h2>
        <p className='mt-1 mb-0 text-[16px] leading-[1.6] text-muted'>
          {view.plan.raid.name}. {COPY.subtitle}
        </p>
      </header>
      <OrganizeRaidSteps
        plan={view.plan}
        startMs={view.startMs}
        started={view.started}
        raidId={view.raidId}
        inRaid
      />
      <DrawerFoot>
        <Button onClick={onClose}>
          <Icon name='tick' />
          {COPY.done}
        </Button>
      </DrawerFoot>
    </Dialog>
  );
}

export default RunRaid;
