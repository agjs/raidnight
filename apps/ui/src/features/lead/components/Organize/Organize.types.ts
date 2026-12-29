import type { ClassName, RaidRole } from "@/lib/game/Game.types";
import type {
  IRaidInfo,
  IRaidPlan,
  IRaidRef,
  IStartOptions
} from "@/lib/raid/Raid.types";
import type { IUnreachable } from "@/lib/reach/Reach.types";

import type { ButtonSize, ButtonVariant } from "@/components/ui/Button/index";
import type { IconName } from "@/components/ui/Icon/index";

import type { IReadiness } from "@/features/lead/Lead.types";

/** One piece of a line of text: bold or plain. */
export interface IRichPart {
  text: string;
  isBold: boolean;
}

/** A button in a section's toolbar. */
export interface IOrganizeAction {
  key: string;
  variant: ButtonVariant;
  size: ButtonSize;
  icon: IconName;
  label: string;
  isDisabled: boolean;
  onClick: () => void;
}

export interface IOrganizeTab {
  raidId: string;
  name: string;
  dayLabel: string;
  isOn: boolean;
  onSelect: () => void;
}

export interface IOrganizeView {
  canPlan: boolean;
  communityName: string;
  tabs: IOrganizeTab[];
  chosen: IRaidRef | null;
}

export interface IOrganizeViewProps {
  view: IOrganizeView | null;
}

/** Same shape as the RaidSwitch provider expects. */
export interface IOrganizeSwitchPick {
  raids: IRaidRef[];
  value: string;
  onChange: (raidId: string) => void;
}

export interface IRaidOneProps {
  raid: IRaidRef;
}

export interface IRaidOneView {
  raidId: string;
  plan: IRaidPlan;
  startMs: number;
  started: boolean;
  isDone: boolean;
  switchPick: IOrganizeSwitchPick;
}

/** One usual-hours row of the start options. */
export type IStartRow = IStartOptions["rows"][number];

export interface IWhenNoteInput {
  changed: boolean;
  past: boolean;
  confirmed: boolean;
  row: IStartRow | undefined;
  pool: number;
}

export interface IKeyedPart {
  key: string;
  part: IRichPart;
}

export type IShortage = NonNullable<IRaidInfo["shortage"]>;

/** Who has not answered yet, as the sign-up section shows it. */
export interface IWaiting {
  count: number;
  names: string[];
  pool: number;
  askable: number;
}

export interface IWhenProps {
  plan: IRaidPlan;
  startMs: number;
  started: boolean;
}

/** What the footer under the date picker shows and does, with the close it was given. */
export interface IWhenFooterView {
  note: string;
  confirmLabel: string;
  isDisabled: boolean;
  onConfirm: (close: () => void) => void;
}

export interface IWhenFooterBound {
  note: string;
  confirmLabel: string;
  isDisabled: boolean;
  onConfirm: () => void;
}

export interface IWhenView {
  state: IRichPart[];
  how: string | null;
  showPicker: boolean;
  value: number | null;
  onChange: (ms: number | null) => void;
  onClosePicker: () => void;
  footer: IWhenFooterView;
}

export interface IPlayersProps {
  plan: IRaidPlan;
  started: boolean;
}

export interface IPlayersView {
  state: IRichPart[];
  how: string | null;
  /** The players the bot cannot message; undefined until the server has said. */
  reach: IUnreachable | undefined;
  actions: IOrganizeAction[];
  raidId: string;
  showInvite: boolean;
  lineUpPath: string;
  lineUpLabel: string;
  isFirstOpen: boolean;
  onCloseFirst: () => void;
  /** The raid whose gear drawer is open, with the score its bar stands on; null while it is closed. */
  gear: { raid: IRaidPlan["raid"]; current: number | null } | null;
  onCloseGear: () => void;
}

export type IReadinessPlayer = IReadiness["players"][number];

export interface IReadyRow {
  key: string;
  name: string;
  cls: ClassName | null;
  role: RaidRole | null;
  flags: string;
}

export interface IReadyProps {
  raidId: string;
}

export interface IReadyView {
  state: IRichPart[];
  how: string | null;
  rows: IReadyRow[];
  hasRows: boolean;
}

export interface INightProps {
  plan: IRaidPlan;
  startMs: number;
  started: boolean;
}

export interface INightCancelRaid {
  id: string;
  name: string;
  date: string;
  start: string;
}

export interface INightView {
  state: IRichPart[];
  actions: IOrganizeAction[];
  cancelRaid: INightCancelRaid | null;
  /** The raid whose end drawer is open; null while it is closed. */
  endRaid: { id: string; name: string } | null;
  onCloseEnd: () => void;
  onCloseCancel: () => void;
  onCancelled: (told: number) => void;
}
