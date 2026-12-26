/**
 * Your standing on a raid as a dot and a few words: signed up, can you come, not signed up, out.
 */
import { useStandingClass } from "@/features/raid/components/WeekStanding/WeekStanding.hooks";
import type { IWeekStandingProps } from "@/features/raid/components/WeekStanding/WeekStanding.types";

export function WeekStanding({ standing }: IWeekStandingProps) {
  const className = useStandingClass(standing.tone);

  return (
    <em className={className}>
      <i />
      {standing.text}
    </em>
  );
}

export default WeekStanding;
