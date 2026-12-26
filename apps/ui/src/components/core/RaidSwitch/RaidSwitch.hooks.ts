import { type RefObject, useContext, useEffect, useRef, useState } from "react";

import { MIN_SWITCHABLE_RAIDS } from "@/components/core/RaidSwitch/RaidSwitch.constants";
import { RaidSwitchContext } from "@/components/core/RaidSwitch/RaidSwitch.context";
import type {
  IRaidSwitchPick,
  IRaidSwitchView
} from "@/components/core/RaidSwitch/RaidSwitch.types";
import { describeRaidWhen } from "@/components/core/RaidSwitch/RaidSwitch.utils";

/** Closes an open list on a press outside it or on Escape. */
export function useDismissOnOutsideClick(
  isOpen: boolean,
  box: RefObject<HTMLSpanElement | null>,
  close: () => void
) {
  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const onPointerDown = (event: MouseEvent) => {
      const target = event.target;
      const isInside =
        box.current !== null &&
        target instanceof Node &&
        box.current.contains(target);

      if (!isInside) {
        close();
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
      }
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, box, close]);
}

export function useRaidSwitch(): IRaidSwitchView | null {
  const pick: IRaidSwitchPick | null = useContext(RaidSwitchContext);
  const [isOpen, setIsOpen] = useState(false);
  const box = useRef<HTMLSpanElement>(null);

  const close = () => {
    setIsOpen(false);
  };

  useDismissOnOutsideClick(isOpen, box, close);

  const current = pick?.raids.find((raid) => raid.raidId === pick.value);

  if (pick === null || current === undefined) {
    return null;
  }

  return {
    name: current.name,
    isSwitchable: pick.raids.length >= MIN_SWITCHABLE_RAIDS,
    isOpen,
    boxRef: box,
    options: pick.raids.map((raid) => ({
      raidId: raid.raidId,
      name: raid.name,
      subline: describeRaidWhen(raid),
      isOn: raid.raidId === pick.value,
      onSelect: () => {
        pick.onChange(raid.raidId);
        close();
      }
    })),
    onToggle: () => {
      setIsOpen(!isOpen);
    }
  };
}
