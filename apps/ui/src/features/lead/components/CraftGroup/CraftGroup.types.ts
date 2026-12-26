import type { ICraftTip } from "@/components/core/CraftName/CraftName.types";

import type { ICraftGuide, ICraftOption } from "@/features/lead/Lead.types";

/** One group of the guide: its rows, each an item with its stand-ins. */
export type TCraftGroupSource = ICraftGuide["groups"][number];

export interface ICraftGroupProps {
  group: TCraftGroupSource;
}

/** The right end of an item's row: who makes it, that it comes from somewhere, or nothing. */
export interface ICraftEndView {
  kind: "makers" | "tag" | "nobody" | "none";
  makers: ICraftOption["makers"];
  label: string;
  title: string | undefined;
}

export interface ICraftOptionView {
  key: string;
  icon: string | null;
  craft: string | null;
  stand: string | undefined;
  iconSize: number;
  tip: ICraftTip;
  end: ICraftEndView;
}

export interface ICraftRowView {
  key: string;
  main: ICraftOptionView;
  alts: ICraftOptionView[];
  briefText: string;
  noteText: string | null;
}

export interface ICraftGroupView {
  key: string;
  label: string;
  iconName: string;
  countText: string | null;
  rows: ICraftRowView[];
}

export interface ICraftGroupViewProps {
  view: ICraftGroupView;
}

export interface ICraftRowEndProps {
  end: ICraftEndView;
}

export interface ICraftRowListProps {
  rows: ICraftRowView[];
}

export interface ICraftRowItemProps {
  row: ICraftRowView;
}

export interface ICraftAltListProps {
  alts: ICraftOptionView[];
}
