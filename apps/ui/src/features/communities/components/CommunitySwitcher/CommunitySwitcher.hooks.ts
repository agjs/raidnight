import { useEffect, useRef, useState } from "react";

import type {
  ICommunityMenuProps,
  ICommunityMenuView
} from "@/features/communities/components/CommunitySwitcher/CommunitySwitcher.types";
import {
  menuLabel,
  orderEntries
} from "@/features/communities/components/CommunitySwitcher/CommunitySwitcher.utils";

/**
 * The menu opens on a click and closes on a click outside it or on Escape. The community the player is in is listed
 * first, then their others.
 */
export function useCommunityMenu(
  props: ICommunityMenuProps
): ICommunityMenuView {
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) {
      return undefined;
    }

    const closeOnOutsideClick = (event: MouseEvent) => {
      const target = event.target;
      const isInside =
        target instanceof Node && boxRef.current?.contains(target) === true;

      if (!isInside) {
        setOpen(false);
      }
    };

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);

    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  return {
    boxRef,
    open,
    label: menuLabel(props.current.name),
    entries: orderEntries(props.communities, props.current.slug),
    onToggle: () => {
      setOpen((wasOpen) => !wasOpen);
    },
    onClose: () => {
      setOpen(false);
    }
  };
}
