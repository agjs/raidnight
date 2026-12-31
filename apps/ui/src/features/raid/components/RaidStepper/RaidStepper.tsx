import { NavButton } from "@/components/ui/Button/index";

import { COPY } from "@/features/raid/components/RaidStepper/RaidStepper.constants";
import { useRaidStepper } from "@/features/raid/components/RaidStepper/RaidStepper.hooks";
import type { IRaidStepperProps } from "@/features/raid/components/RaidStepper/RaidStepper.types";

export function RaidStepper(props: IRaidStepperProps) {
  const view = useRaidStepper(props);

  return (
    <div className='mb-2 flex items-center gap-2 max-[800px]:hidden'>
      <NavButton
        disabled={!props.hasPrevious}
        onClick={view.onPrevious}
        aria-label={COPY.previousLabel}
      >
        {COPY.previousSign}
      </NavButton>
      <NavButton
        disabled={!props.hasNext}
        onClick={view.onNext}
        aria-label={COPY.nextLabel}
      >
        {COPY.nextSign}
      </NavButton>
    </div>
  );
}

export default RaidStepper;
