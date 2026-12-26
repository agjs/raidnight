import type { ICharacter } from "@/lib/character/Character.types";
import type { RaidRole } from "@/lib/game/Game.types";
import type { IUsualSlot } from "@/lib/time/Time.types";

export interface IHowStepProps {
  character: ICharacter;
  specName: string;
  role: RaidRole;
  usual: IUsualSlot[];
}

/** One line of the weekly check: a day and its hours, e.g. "Wednesday" and "20:00 to 23:00". */
export interface IHowDayLine {
  day: string;
  range: string;
}

export interface IHowCommand {
  command: string;
  text: string;
}

export interface IHowStepView {
  firstDay: string;
  dayLines: IHowDayLine[];
  hasDayLines: boolean;
  placesTold: string;
  roleLabel: string;
  youName: string;
  youClass: ICharacter["cls"];
  youRole: RaidRole;
  youLine: string;
  commands: IHowCommand[];
}

export interface IHowStepViewProps {
  view: IHowStepView;
}
