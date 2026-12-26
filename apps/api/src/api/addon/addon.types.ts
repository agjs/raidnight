import {
  type AttendanceResult,
  type IOutcome,
} from "../../lib/addon/addon.types";

export interface IReportView {
  saved: boolean;
  summary: IOutcome["summary"];
  attendance: {
    name: string;
    result: AttendanceResult;
    was: AttendanceResult | null;
    changes: boolean;
  }[];
  loot: {
    itemName: string;
    playerName: string;
    how: string;
    onRoster: boolean;
  }[];
  strangers: string[];
}
