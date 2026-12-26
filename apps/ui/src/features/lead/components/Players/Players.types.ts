import type { ChangeEvent } from "react";

import type { IPlayerProfile } from "@/lib/character/Character.types";
import type { IMember, MemberStanding } from "@/lib/community/Community.types";
import type { ClassName } from "@/lib/game/Game.types";

import type { MarkTone } from "@/components/ui/Mark/Mark.types";

/** The standing filter: everyone, or one standing. */
export type TStandingFilter = "all" | MemberStanding;

/** One player joined with their record and the names of their specs, before it is shown. */
export interface IPlayersEntry {
  player: IPlayerProfile;
  member: IMember | undefined;
  specName: string;
  secondName: string;
  roleName: string;
}

export interface IPlayersAttendanceView {
  attended: number;
  of: number;
}

/** The four leader-only columns of a row: a player's record. */
export interface IPlayersRecordView {
  attendance: IPlayersAttendanceView | null;
  noShows: number;
  benched: number;
  standing: MemberStanding;
  tone: MarkTone;
  pinText: string | null;
}

export interface IPlayersRowView {
  key: string;
  characterId: string;
  name: string;
  surname: string;
  realName: string | null;
  verified: boolean;
  cls: ClassName;
  avatarUrl: string | null;
  playsText: string;
  roleLine: string;
  gearText: string;
  record: IPlayersRecordView | null;
  onOpen: () => void;
}

export interface IPlayersFilterView {
  key: TStandingFilter;
  label: string;
  isOn: boolean;
  onSelect: () => void;
}

/** The roster as the view draws it, already filtered and sorted by the hook. */
export interface IPlayersView {
  lead: boolean;
  listCount: number;
  showSearch: boolean;
  showFilters: boolean;
  query: string;
  onQueryChange: (event: ChangeEvent<HTMLInputElement>) => void;
  filters: IPlayersFilterView[];
  isEmpty: boolean;
  rows: IPlayersRowView[];
}

export interface IPlayersViewProps {
  view: IPlayersView;
}

export interface IPlayersFilterListProps {
  filters: IPlayersFilterView[];
}

export interface IPlayersRowListProps {
  rows: IPlayersRowView[];
  lead: boolean;
}
