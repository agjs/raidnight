import { type CSSProperties, useCallback, useMemo, useState } from "react";

import { CRAFT_CLASS } from "@/components/core/CraftName/CraftName.constants";
import type {
  ICraftNameProps,
  ICraftTip
} from "@/components/core/CraftName/CraftName.types";
import {
  classNameColour,
  craftLines,
  isEffectLine,
  isPresent,
  madeFromLabel,
  materialsLine,
  rarityColour,
  sourceLine
} from "@/components/core/CraftName/CraftName.utils";
import { keyedItems } from "@/components/core/ItemTooltip/ItemTooltip.utils";
import { useDismissOnOutside } from "@/components/ui/Dialog/Dialog.hooks";
import { useAnchoredBox } from "@/components/ui/Popover/Popover.hooks";

export interface ICraftLineView {
  key: string;
  text: string;
  className: string | undefined;
}

export interface ICraftMakerView {
  key: string;
  name: string;
  style: CSSProperties;
}

export interface ICraftNameView {
  ref: (node: HTMLElement | null) => void;
  tipRef: (node: HTMLElement | null) => void;
  open: boolean;
  nameColour: string | undefined;
  nameStyle: CSSProperties;
  tipStyle: CSSProperties;
  icon: string | null | undefined;
  typeLine: string | null;
  lines: ICraftLineView[];
  materials: string | null;
  madeFrom: string;
  source: string;
  makers: ICraftMakerView[];
  showNobody: boolean;
  hoverOn: () => void;
  hoverOff: () => void;
  toggle: () => void;
}

/** Hover or focus opens the tooltip; a click pins it until the next click, a press outside, or Escape. */
export function useCraftName({ item }: ICraftNameProps): ICraftNameView {
  const tip = useAnchoredBox();
  const [hover, setHover] = useState(false);
  const [pinned, setPinned] = useState(false);
  const inside = useMemo(() => [tip.anchor, tip.box], [tip.anchor, tip.box]);
  const dismiss = useCallback(() => {
    setPinned(false);
  }, []);

  useDismissOnOutside(pinned, dismiss, inside, "mousedown");

  const open = pinned || hover;
  const colour = rarityColour(item.rarity);

  return {
    ref: tip.anchorRef,
    tipRef: tip.boxRef,
    open,
    nameColour: colour,
    nameStyle: { color: colour },
    tipStyle: tip.style,
    icon: item.icon,
    typeLine: isPresent(item.type) ? String(item.type) : null,
    lines: keyedItems(craftLines(item), (line) => line).map(
      ({ key, item: line }) => ({
        key,
        text: line,
        className: isEffectLine(line) ? CRAFT_CLASS.effect : undefined
      })
    ),
    materials: hasMaterials(item) ? materialsLine(item.needs ?? []) : null,
    madeFrom: madeFromLabel(item.makes),
    source: sourceLine(item),
    makers: keyedItems(item.makers, (maker) => maker.characterId).map(
      ({ key, item: maker }) => ({
        key,
        name: maker.name,
        style: { color: classNameColour(maker.cls) }
      })
    ),
    showNobody: item.makers.length === 0 && isPresent(item.craft),
    hoverOn: () => {
      setHover(true);
    },
    hoverOff: () => {
      setHover(false);
    },
    toggle: () => {
      setPinned((current) => !current);
    }
  };
}

function hasMaterials(item: ICraftTip): boolean {
  return item.needs !== undefined && item.needs.length > 0;
}
