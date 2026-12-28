/*
 * The gear a raid asks for, picked as one of a few named steps, never a number: "None" and the steps as pills,
 * with one line under them saying what the chosen step means. Used wherever a leader sets a raid's gear bar.
 */
import { COPY } from "@/components/core/GearStepPick/GearStepPick.constants";
import { useGearStepPick } from "@/components/core/GearStepPick/GearStepPick.hooks";
import type { IGearStepPickProps } from "@/components/core/GearStepPick/GearStepPick.types";
import { Chip } from "@/components/ui/Seg/index";

export function GearStepPick(props: IGearStepPickProps) {
  const view = useGearStepPick(props);
  const options = view.options.map((option) => (
    <Chip
      key={option.key}
      on={option.isOn}
      role='radio'
      aria-checked={option.isOn}
      onClick={option.onSelect}
    >
      {option.label}
    </Chip>
  ));

  return (
    <div>
      <div
        className='flex flex-wrap gap-1.5'
        role='radiogroup'
        aria-label={COPY.group}
      >
        {options}
      </div>
      <p className='mt-2.5 mb-0 text-[13px] leading-[1.6] text-fg-soft'>
        {view.note}
      </p>
    </div>
  );
}

export default GearStepPick;
