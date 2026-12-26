import {
  type CSSProperties,
  type MouseEvent,
  type RefObject,
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState
} from "react";

import { classNames } from "@/lib/classnames/classNames";

import { GEAR_CLASS } from "@/components/core/GearItem/GearItem.constants";
import type {
  GearEntry,
  GearTipRow,
  IGearPoint
} from "@/components/core/GearItem/GearItem.types";
import {
  gearTipRows,
  placeTip,
  qualityClass,
  slotLabel
} from "@/components/core/GearItem/GearItem.utils";
import { useDismissOnOutside } from "@/components/ui/Dialog/Dialog.hooks";

export interface IGearItemView {
  ref: RefObject<HTMLButtonElement | null>;
  tipRef: RefObject<HTMLDivElement | null>;
  open: boolean;
  quality: string;
  hasIcon: boolean;
  icon: string | null;
  slot: string;
  enchant: string | null;
  tipTitleClass: string;
  tipStyle: CSSProperties;
  tipRows: GearTipRow[];
  hoverOn: () => void;
  hoverOff: () => void;
  trackPointer: (e: MouseEvent<HTMLButtonElement>) => void;
  toggle: () => void;
}

/**
 * One worn item. Hover or focus shows the tooltip, which follows the pointer; a click or tap pins it until the next
 * click, a press outside the item, or Escape. The tooltip is placed once the pointer or the row is known.
 */
export function useGearItem(item: GearEntry): IGearItemView {
  const ref = useRef<HTMLButtonElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [pointer, setPointer] = useState<IGearPoint | null>(null);
  const [at, setAt] = useState<{ left: number; top: number } | null>(null);
  const open = (hover || pinned) && item.tip.length > 0;
  const inside = useMemo(() => [ref], []);
  const dismiss = useCallback(() => {
    setPinned(false);
  }, []);

  useDismissOnOutside(pinned, dismiss, inside, "mousedown");

  useLayoutEffect(() => {
    if (!open) {
      setAt(null);

      return;
    }

    const row = ref.current?.getBoundingClientRect();

    if (row === undefined) {
      return;
    }

    const height = tipRef.current?.offsetHeight ?? 0;

    setAt(
      placeTip(row, pointer, height, {
        width: window.innerWidth,
        height: window.innerHeight
      })
    );
  }, [open, pointer]);

  return {
    ref,
    tipRef,
    open,
    quality: classNames(GEAR_CLASS.name, qualityClass(item.quality)),
    hasIcon: item.icon !== null && item.icon !== "",
    icon: item.icon,
    slot: slotLabel(item.slot),
    enchant: item.enchant !== null && item.enchant !== "" ? item.enchant : null,
    tipTitleClass: classNames(GEAR_CLASS.title, qualityClass(item.quality)),
    tipStyle:
      at === null
        ? { left: 0, top: 0, visibility: "hidden" }
        : { left: at.left, top: at.top },
    tipRows: gearTipRows(item.tip),
    hoverOn: () => {
      setHover(true);
    },
    hoverOff: () => {
      setHover(false);
      setPointer(null);
    },
    trackPointer: (e) => {
      setPointer({ x: e.clientX, y: e.clientY });
    },
    toggle: () => {
      setPinned((current) => !current);
    }
  };
}
