import {
  COMMANDS,
  COPY,
  EXAMPLE_FIRST_DAY
} from "@/features/setup/components/HowStep/HowStep.constants";
import type {
  IHowStepProps,
  IHowStepView
} from "@/features/setup/components/HowStep/HowStep.types";
import {
  roleLabel,
  usualDayLines
} from "@/features/setup/components/HowStep/HowStep.utils";

/**
 * Works out what the example messages say, from the player's usual times and their character.
 */
export function useHowStep({
  character,
  specName,
  role,
  usual
}: IHowStepProps): IHowStepView {
  const dayLines = usualDayLines(usual);
  const firstLine = dayLines[0];
  const firstDay = firstLine?.day ?? EXAMPLE_FIRST_DAY;
  const isSunday = firstDay === EXAMPLE_FIRST_DAY;

  return {
    firstDay,
    dayLines,
    hasDayLines: dayLines.length > 0,
    placesTold: isSunday ? COPY.saturday : COPY.dayBefore,
    roleLabel: roleLabel(role),
    youName: character.firstName,
    youClass: character.cls,
    youRole: role,
    youLine: `${character.cls} · ${specName} · ${character.region} · ${character.faction}`,
    commands: [...COMMANDS]
  };
}
