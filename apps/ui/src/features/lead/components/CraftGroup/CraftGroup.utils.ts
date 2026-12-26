import type { ICraftTip } from "@/components/core/CraftName/CraftName.types";

import type { ICraftOption } from "@/features/lead/Lead.types";
import {
  ALT_ICON_SIZE,
  COPY,
  ENCHANT_KEY,
  ENCHANT_STAND,
  GROUP_ICON,
  GROUP_ICON_FALLBACK,
  MAIN_ICON_SIZE
} from "@/features/lead/components/CraftGroup/CraftGroup.constants";
import type {
  ICraftEndView,
  ICraftGroupView,
  ICraftOptionView,
  ICraftRowView,
  TCraftGroupSource
} from "@/features/lead/components/CraftGroup/CraftGroup.types";
import { briefOf } from "@/features/lead/components/CraftRecipe/CraftRecipe.utils";

export function isFilled(value: string | null | undefined): value is string {
  return value !== null && value !== undefined && value !== "";
}

/** Where an item nobody crafts comes from, as one word. */
export function originOf(from: string | null): string {
  const text = (from ?? "").toLowerCase();

  if (text.includes("drop")) {
    return "Drops";
  }

  if (text.includes("vendor")) {
    return "Vendor";
  }

  if (isFilled(from)) {
    return "Quest";
  }

  return "Not crafted";
}

/** Makers by name when there are some; else the origin of an item nobody crafts; else a note, or nothing when quiet. */
export function endOf(option: ICraftOption, quiet: boolean): ICraftEndView {
  if (option.makers.length > 0) {
    return {
      kind: "makers",
      makers: option.makers,
      label: "",
      title: undefined
    };
  }

  if (!isFilled(option.craft)) {
    return {
      kind: "tag",
      makers: [],
      label: originOf(option.from),
      title: option.from ?? undefined
    };
  }

  if (quiet) {
    return { kind: "none", makers: [], label: "", title: undefined };
  }

  return {
    kind: "nobody",
    makers: [],
    label: COPY.nobodyHere,
    title: undefined
  };
}

export function tipOf(option: ICraftOption, enchant: boolean): ICraftTip {
  return { ...option, enchant };
}

interface IOptionSlot {
  key: string;
  enchant: boolean;
  stand: string | undefined;
  iconSize: number;
  quiet: boolean;
}

export function optionViewOf(
  option: ICraftOption,
  slot: IOptionSlot
): ICraftOptionView {
  return {
    key: slot.key,
    icon: option.icon,
    craft: option.craft,
    stand: slot.stand,
    iconSize: slot.iconSize,
    tip: tipOf(option, slot.enchant),
    end: endOf(option, slot.quiet)
  };
}

export function noteTextOf(note: string | null): string | null {
  if (!isFilled(note)) {
    return null;
  }

  return note.charAt(0).toUpperCase() + note.slice(1);
}

/** The small line under the main item: its use, or for enchants its kind and use. */
export function briefTextOf(main: ICraftOption, enchant: boolean): string {
  const brief = briefOf(main.use);

  if (brief === "") {
    return "";
  }

  if (enchant) {
    return `${String(main.type)}: ${String(main.use)}`;
  }

  return brief;
}

export function rowsOf(group: TCraftGroupSource): ICraftRowView[] {
  const enchant = group.key === ENCHANT_KEY;

  return group.rows.flatMap((row, index) => {
    const [main, ...alts] = row.options;

    if (main === undefined) {
      return [];
    }

    return [
      {
        key: String(index),
        main: optionViewOf(main, {
          key: main.name,
          enchant,
          stand: enchant ? ENCHANT_STAND : undefined,
          iconSize: MAIN_ICON_SIZE,
          quiet: false
        }),
        alts: alts.map((alt) =>
          optionViewOf(alt, {
            key: alt.name,
            enchant: false,
            stand: undefined,
            iconSize: ALT_ICON_SIZE,
            quiet: true
          })
        ),
        briefText: briefTextOf(main, enchant),
        noteText: noteTextOf(row.note)
      }
    ];
  });
}

/** "3 of 5 made here": how many of the group's crafted items are made by someone here. */
export function countTextOf(group: TCraftGroupSource): string | null {
  const crafted = group.rows.filter((row) =>
    row.options.some((option) => isFilled(option.craft))
  );
  const covered = crafted.filter((row) =>
    row.options.some((option) => option.makers.length > 0)
  ).length;

  if (covered === 0) {
    return null;
  }

  return `${String(covered)} of ${String(crafted.length)}${COPY.madeHere}`;
}

export function iconNameOf(groupKey: string): string {
  const icon = GROUP_ICON[groupKey];

  if (icon === undefined) {
    return GROUP_ICON_FALLBACK;
  }

  return icon;
}

export function groupViewOf(group: TCraftGroupSource): ICraftGroupView {
  return {
    key: group.key,
    label: group.label,
    iconName: iconNameOf(group.key),
    countText: countTextOf(group),
    rows: rowsOf(group)
  };
}
