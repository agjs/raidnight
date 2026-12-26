/*
 * Picking when a raid starts: one date-and-time field (components/DateTimeFields). Under it, one line says how many
 * players are usually free then, and one link fills in the evening most players are free.
 */
import { useTimePick } from "@/components/core/TimePick/TimePick.hooks";
import type {
  ITimePickProps,
  ITimePickViewProps
} from "@/components/core/TimePick/TimePick.types";
import { Button } from "@/components/ui/Button/index";
import { DateTimeField } from "@/components/ui/DateTimeFields/index";

export function TimePickView({ view }: ITimePickViewProps) {
  return (
    <div>
      <DateTimeField value={view.value} onChange={view.onDateChange} />
      <p className='mt-3 mb-1.5 min-h-[1.4em] leading-[1.6] text-fg-soft'>
        {view.said}
      </p>
      {view.suggestion !== null && (
        <Button variant='link' onClick={view.suggestion.onSelect}>
          {view.suggestion.label}
        </Button>
      )}
    </div>
  );
}

export function TimePick(props: ITimePickProps) {
  const view = useTimePick(props);

  return <TimePickView view={view} />;
}

export default TimePick;
