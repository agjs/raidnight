import type { ICalendarRaid } from "@/lib/calendar/Calendar.types";

import type { IDecision, IMyPage } from "@/features/you/You.types";

export interface IYourRaidsPastRowView {
  key: string;
  date: string;
  raidName: string;
  outcome: string;
}

export interface IYourRaidsDecisionView {
  id: string;
  title: string;
  onOpen: () => void;
}

export interface IYourRaidsView {
  page: IMyPage;
  nextRaids: ICalendarRaid[];
  hasNoRaids: boolean;
  pastRows: IYourRaidsPastRowView[];
  hasPast: boolean;
  decisions: IYourRaidsDecisionView[];
  hasDecisions: boolean;
  openDecision: IDecision | null;
  onCloseDecision: () => void;
}
