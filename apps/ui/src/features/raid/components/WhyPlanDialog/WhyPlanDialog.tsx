/* Why the plan of a raid is what it is. */
import { Button, LinkButton } from "@/components/ui/Button/index";
import { Dialog, DrawerFoot } from "@/components/ui/Dialog/index";
import { Icon } from "@/components/ui/Icon/index";

import { COPY } from "@/features/raid/components/WhyPlanDialog/WhyPlanDialog.constants";
import { useWhyPlanDialog } from "@/features/raid/components/WhyPlanDialog/WhyPlanDialog.hooks";
import type { IWhyPlanDialogProps } from "@/features/raid/components/WhyPlanDialog/WhyPlanDialog.types";

export function WhyPlanDialog(props: IWhyPlanDialogProps) {
  const { plan, onClose } = props;
  const { preset, satOut, bossCount } = useWhyPlanDialog(props);

  return (
    <Dialog labelledBy='why-title' onClose={onClose}>
      <h2 id='why-title' className='mt-0 mb-1.5 flex-none pr-9 text-[24px]'>
        {COPY.title}
      </h2>
      <p className='mt-0 mb-[18px] flex-none text-[16px] leading-[1.6] text-fg-soft'>
        {plan.raid.name}
        {COPY.ledBy}
        {plan.raid.leaderName}
      </p>
      <p className='flex-none leading-[1.6] text-fg-soft'>
        {plan.fillSummary}
        {COPY.swaps}
      </p>
      {preset !== null && (
        <p className='flex-none leading-[1.6] text-fg-soft'>
          {plan.raid.leaderName}
          {COPY.setTo}
          <b>{preset.name}</b>
          {COPY.presetSeparator} {preset.about}
        </p>
      )}
      {satOut !== null && (
        <p className='flex-none leading-[1.6] text-fg-soft'>
          {COPY.satOutStart}
          <b>{satOut}</b>
          {COPY.of}
          {bossCount}
          {COPY.bosses}
        </p>
      )}
      <DrawerFoot>
        <Button onClick={onClose}>
          <Icon name='tick' />
          {COPY.gotIt}
        </Button>
        <LinkButton variant='steel' to='/me' onClick={onClose}>
          {COPY.openMyPage}
          <Icon name='open' />
        </LinkButton>
      </DrawerFoot>
    </Dialog>
  );
}

export default WhyPlanDialog;
