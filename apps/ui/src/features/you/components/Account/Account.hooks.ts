import { useState } from "react";

import { useCalendar } from "@/lib/calendar/Calendar.queries";
import type { IOwnCharacter } from "@/lib/character/Character.types";
import { classColour } from "@/lib/game/classes";
import { useMyReach } from "@/lib/reach/Reach.queries";
import { reachNotice } from "@/lib/reach/Reach.utils";
import { useMyCharacters } from "@/lib/session/Session.queries";
import { hoursAWeek } from "@/lib/time/dates";

import { useToast } from "@/components/ui/Toast/index";

import {
  usePlayCharacterMutation,
  useSetCraftSharingMutation,
  useSetMessagesOffMutation,
  useSignOutMutation
} from "@/features/you/You.account.mutations";
import { useCraftSharing, useMyPage } from "@/features/you/You.queries";
import { COPY } from "@/features/you/components/Account/Account.constants";
import type {
  IAccountCharacterView,
  IAccountProps,
  IAccountToggleView,
  IAccountView
} from "@/features/you/components/Account/Account.types";

function useSharingRow(): IAccountToggleView | null {
  const { data } = useCraftSharing();
  const sharing = useSetCraftSharingMutation();
  const toast = useToast();

  if (data === undefined) {
    return null;
  }

  return {
    title: COPY.craftSharing,
    text: data.enabled ? COPY.craftsShared : COPY.craftsHidden,
    label: data.enabled ? COPY.hideCrafts : COPY.shareCrafts,
    disabled: sharing.isPending,
    onToggle: () => {
      sharing.mutate([!data.enabled], {
        onError: (err) => {
          toast(err.message);
        }
      });
    }
  };
}

/** The title of the Battle.net row: how many of the characters are proven. */
function battlenetTitleFor(anyVerified: boolean, allVerified: boolean): string {
  if (allVerified) {
    return COPY.verified;
  }

  if (anyVerified) {
    return COPY.someVerified;
  }

  return COPY.notVerified;
}

/**
 * The account page: characters and who plays them, Battle.net, raiding, Discord messages, leaving and signing out.
 */
export function useAccount({ community }: IAccountProps): IAccountView {
  const { data: page } = useMyPage();
  const { data: characters } = useMyCharacters();
  const { data: calendar } = useCalendar();
  const [isLeaving, setLeaving] = useState(false);
  const [isEditingTimes, setEditingTimes] = useState(false);
  const play = usePlayCharacterMutation();
  const signOut = useSignOutMutation();
  const messages = useSetMessagesOffMutation();
  // messages can be on and still not arrive: the row then says why, like the line under the top bar
  const { data: reach } = useMyReach(true);
  const messagesOn = reachNotice(reach)?.text ?? COPY.messagesOn;
  const toast = useToast();
  const list = characters ?? [];
  const allVerified = list.length > 0 && list.every((c) => c.verified === true);
  const anyVerified = list.some((c) => c.verified === true);

  const characterRows = list.map((ch) =>
    characterView(ch, community, play, toast)
  );
  const messagesView =
    page === undefined
      ? null
      : {
          title: COPY.discordMessages,
          text: page.messagesOff ? COPY.messagesOff : messagesOn,
          label: page.messagesOff ? COPY.turnOn : COPY.stopThem,
          disabled: messages.isPending,
          onToggle: () => {
            messages.mutate([!page.messagesOff], {
              onSuccess: (r) => {
                toast(r.off ? COPY.botWillNot : COPY.botWritesAgain);
              },
              onError: (err) => {
                toast(err.message);
              }
            });
          }
        };

  return {
    community,
    characters: characterRows,
    allVerified,
    anyVerified,
    battlenetTitle: battlenetTitleFor(anyVerified, allVerified),
    battlenetText: allVerified ? COPY.verifiedHint : COPY.unverifiedHint,
    usualTimesText: `${page === undefined ? "" : `${hoursAWeek(page.usualMinutes)}.`} ${COPY.plannedAround}`,
    times:
      calendar === undefined
        ? null
        : {
            usual: calendar.usual,
            isOpen: isEditingTimes,
            onOpen: () => {
              setEditingTimes(true);
            },
            onClose: () => {
              setEditingTimes(false);
            }
          },
    sharing: useSharingRow(),
    messages: messagesView,
    onSignOut: () => {
      signOut.mutate([]);
    },
    onLeave: () => {
      setLeaving(true);
    },
    isLeaving,
    onCloseLeave: () => {
      setLeaving(false);
    }
  };
}

function characterView(
  ch: IOwnCharacter,
  community: string,
  play: ReturnType<typeof usePlayCharacterMutation>,
  toast: (message: string) => void
): IAccountCharacterView {
  return {
    key: ch.id,
    cls: ch.cls,
    nameStyle: { color: classColour(ch.cls) },
    firstName: ch.firstName,
    surname: ch.surname,
    isVerified: ch.verified === true,
    detail: ch.playingHere
      ? `${ch.cls} · ${COPY.playHere} ${community}`
      : ch.cls,
    play: ch.playingHere
      ? null
      : {
          label: `${COPY.playPrefix} ${community}`,
          disabled: play.isPending,
          onPlay: () => {
            play.mutate([ch.id], {
              onSuccess: () => {
                toast(
                  `${COPY.nowPlay} ${ch.firstName} ${COPY.inCommunity} ${community}.`
                );
              },
              onError: (err) => {
                toast(err.message);
              }
            });
          }
        }
  };
}
