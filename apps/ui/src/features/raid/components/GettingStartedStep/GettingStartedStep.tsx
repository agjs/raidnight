/**
 * One step of "Getting started": a tick when done, the words, an optional progress bar, and the action beside it.
 */
import { Icon } from "@/components/ui/Icon/index";

import { useGettingStartedStep } from "@/features/raid/components/GettingStartedStep/GettingStartedStep.hooks";
import type { IGettingStartedStepProps } from "@/features/raid/components/GettingStartedStep/GettingStartedStep.types";

export function GettingStartedStep({
  step,
  children
}: IGettingStartedStepProps) {
  const model = useGettingStartedStep(step);

  return (
    <li className={model.className}>
      <span className={model.markClassName}>
        {step.done && <Icon name='tick' size={13} />}
      </span>
      <span className='min-w-0 flex-1'>
        <b className={model.titleClassName}>{step.title}</b>
        <small className='block text-[13px] text-muted'>{step.text}</small>
        {model.showMeter && (
          <span
            className='mt-[7px] block h-1 w-[180px] overflow-hidden rounded-[2px] bg-card-raised'
            aria-hidden='true'
          >
            <i
              className='block h-full rounded-[2px] bg-brass'
              style={{ width: model.meterWidth }}
            />
          </span>
        )}
      </span>
      {children}
    </li>
  );
}

export default GettingStartedStep;
