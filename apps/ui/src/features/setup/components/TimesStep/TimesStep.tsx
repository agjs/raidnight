/**
 * Step 2: the evenings you can usually raid, each one off or from a time until a time.
 */
import { AvailabilityEditor } from "@/components/core/AvailabilityEditor/index";

import { COPY } from "@/features/setup/components/TimesStep/TimesStep.constants";
import { useTimesStep } from "@/features/setup/components/TimesStep/TimesStep.hooks";
import type {
  ITimesStepProps,
  ITimesStepViewProps
} from "@/features/setup/components/TimesStep/TimesStep.types";

export function TimesStepView({ view }: ITimesStepViewProps) {
  return (
    <>
      <p className='text-[17px] leading-[1.6] text-muted'>{COPY.lead}</p>
      <AvailabilityEditor usual={view.usual} />
    </>
  );
}

export function TimesStep(props: ITimesStepProps) {
  const view = useTimesStep(props);

  return <TimesStepView view={view} />;
}

export default TimesStep;
