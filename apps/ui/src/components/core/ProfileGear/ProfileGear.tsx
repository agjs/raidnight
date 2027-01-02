/**
 * The gear a player wears, as the game reported it, in two columns.
 */
import { cn } from "@/lib/classnames/cn";

import { GearItem } from "@/components/core/GearItem/index";
import { useProfileGearView } from "@/components/core/ProfileGear/ProfileGear.hooks";
import type { IProfileGearProps } from "@/components/core/ProfileGear/ProfileGear.types";
import {
  COPY,
  PROFILE_CLASS
} from "@/components/core/ProfilePage/ProfilePage.constants";
import { UpdateGearButton } from "@/components/core/UpdateGearButton/index";
import { Cap } from "@/components/ui/Cap/index";

export function ProfileGear({ gear, readAt, own }: IProfileGearProps) {
  const view = useProfileGearView({ gear, readAt });
  const items = gear.map((item) => <GearItem key={item.slot} item={item} />);

  return (
    <section>
      <div className='flex flex-wrap items-center justify-between gap-x-4'>
        <Cap as='h3' gap='md' lead='always'>
          {COPY.gear}
          {view.readNote !== null && (
            <span className='ml-2 font-bold tracking-[.08em] text-dim'>
              {view.readNote}
            </span>
          )}
        </Cap>
        {own === true && <UpdateGearButton readAt={readAt} />}
      </div>
      <div
        className={cn(
          PROFILE_CLASS.grid,
          "grid-flow-col grid-cols-[1fr_1fr] gap-x-10 gap-y-0 max-[901px]:grid-flow-row max-[901px]:grid-cols-[1fr] max-[901px]:grid-rows-none!"
        )}
        style={view.gridStyle}
      >
        {items}
      </div>
    </section>
  );
}

export default ProfileGear;
