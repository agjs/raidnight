import { type IGearBar } from "../../lib/gear/gear-bar.types";

/** The leader who sets a raid's gear bar or lets a player in despite it. */
export interface IGearBarActor {
  id: string;
  displayName: string;
  defaultPresetSlug: string | null;
}

export interface ISetGearBarResult {
  ok: true;
  bar: IGearBar | null;
  below: number;
}
