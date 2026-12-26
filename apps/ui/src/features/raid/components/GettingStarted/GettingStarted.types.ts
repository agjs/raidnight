import type { ICalendarRaid } from "@/lib/calendar/Calendar.types";

import type { IGettingStartedStepView } from "@/features/raid/components/GettingStartedStep/GettingStartedStep.types";

export interface IGettingStartedProps {
  raids: ICalendarRaid[];
  played: boolean;
}

export interface IGettingStartedView {
  heading: string;
  invite: IGettingStartedStepView;
  plan: IGettingStartedStepView & { showStartRaid: boolean };
  confirm: (IGettingStartedStepView & { organizeHref: string }) | null;
}

export interface IGettingStartedViewProps {
  view: IGettingStartedView;
}
