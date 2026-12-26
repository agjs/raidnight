/** A player's own open boss requests, which only a leader can answer. */
import { Cap } from "@/components/ui/Cap/index";

import { BossRequestLine } from "@/features/raid/components/BossRequestLine/index";
import { COPY } from "@/features/raid/components/RaidSideRequests/RaidSideRequests.constants";
import { useRaidSideRequests } from "@/features/raid/components/RaidSideRequests/RaidSideRequests.hooks";
import type { IRaidSideRequestsProps } from "@/features/raid/components/RaidSideRequests/RaidSideRequests.types";

export function RaidSideRequests(props: IRaidSideRequestsProps) {
  const rows = useRaidSideRequests(props);

  const cards = rows.map(({ request, bossName }) => (
    <div
      className='[&+&]:mt-3.5 [&+&]:border-t [&+&]:border-hairline [&+&]:pt-3.5'
      key={request.id}
    >
      <p className='m-0 text-[14px] leading-[1.5] text-fg-soft'>
        <BossRequestLine request={request} bossName={bossName} />
      </p>
      <p className='mt-3 mb-0 text-[12.5px] leading-[1.45] text-dim'>
        {COPY.waiting}
      </p>
    </div>
  ));

  return (
    <section className='border-t border-hairline py-[22px] first:border-t-0 first:pt-0'>
      <Cap as='h3' gap='md'>
        {COPY.title}
      </Cap>
      {cards}
    </section>
  );
}

export default RaidSideRequests;
