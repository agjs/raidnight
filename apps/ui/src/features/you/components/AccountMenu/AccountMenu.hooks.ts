import { type RefObject, useCallback, useMemo, useRef, useState } from "react";

import { useCalendar } from "@/lib/calendar/Calendar.queries";
import { hoursAWeek } from "@/lib/time/dates";

import { useDismissOnOutside } from "@/components/ui/Dialog/Dialog.hooks";

import { useSignOutMutation } from "@/features/you/You.account.mutations";
import { useMyPage } from "@/features/you/You.queries";
import { COPY } from "@/features/you/components/AccountMenu/AccountMenu.constants";
import type { IAccountMenuView } from "@/features/you/components/AccountMenu/AccountMenu.types";

/**
 * The menu on the player's name: it opens on a click and closes on a press outside it or on Escape. Raid times
 * open their drawer from here, so the menu closes first.
 */
export function useAccountMenu(asPage: boolean): IAccountMenuView & {
  boxRef: RefObject<HTMLDivElement | null>;
} {
  const [open, setOpen] = useState(false);
  const [isTimesOpen, setTimesOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const inside = useMemo(() => [boxRef], []);
  const close = useCallback(() => {
    setOpen(false);
  }, []);
  const { data: page } = useMyPage();
  const { data: calendar } = useCalendar();
  const signOut = useSignOutMutation();
  const usual = calendar?.usual ?? null;

  useDismissOnOutside(open, close, inside, "mousedown");

  return {
    boxRef,
    open,
    itemRole: asPage ? undefined : "menuitem",
    compact: !asPage,
    onToggle: () => {
      setOpen((wasOpen) => !wasOpen);
    },
    onClose: close,
    timesText: page === undefined ? "" : hoursAWeek(page.usualMinutes),
    messagesText: page?.messagesOff === true ? COPY.off : COPY.on,
    canOpenTimes: usual !== null,
    timesDrawer: isTimesOpen ? usual : null,
    onOpenTimes: () => {
      setOpen(false);
      setTimesOpen(true);
    },
    onCloseTimes: () => {
      setTimesOpen(false);
    },
    onSignOut: () => {
      signOut.mutate([]);
    }
  };
}
