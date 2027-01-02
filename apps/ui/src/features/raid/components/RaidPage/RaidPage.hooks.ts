import { useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";

import { permissionsOf } from "@/lib/community/permissions";
import { useReserves } from "@/lib/raid/Raid.planning.queries";
import {
  useBossRequests,
  useRaidList,
  useRaidPlan
} from "@/lib/raid/Raid.queries";
import type { IRaidRef } from "@/lib/raid/Raid.types";
import { useUnreachable } from "@/lib/reach/Reach.queries";
import { useCharacter, useSession } from "@/lib/session/Session.queries";

import { useCopyRaidLink } from "@/components/core/CopyInvite/CopyInvite.hooks";
import { useToast } from "@/components/ui/Toast/index";

import { useSetAttendanceMutation } from "@/features/raid/Raid.attendance.mutations";
import { useRaidLoot, useRaidRecord } from "@/features/raid/Raid.queries";
import { overfullText } from "@/features/raid/components/OverfullNote/OverfullNote.utils";
import { COPY } from "@/features/raid/components/RaidPage/RaidPage.constants";
import type { IRaidPageView } from "@/features/raid/components/RaidPage/RaidPage.types";
import {
  editRoleOf,
  invitesStill,
  isLive,
  neighbourOf,
  pathOf,
  standingOf,
  steppableRaids,
  tabOf
} from "@/features/raid/components/RaidPage/RaidPage.utils";
import type { RaidTab } from "@/features/raid/components/RaidTabs/index";

/** The open tab and raid, and the ways to move between them. */
export function useRaidNavigation(
  raidId: string,
  tab: RaidTab,
  raids: IRaidRef[]
) {
  const navigate = useNavigate();
  // how often the reader asked to pick: each ask opens the loot tab on the loot to pick from, not on the board
  const [pickRequests, setPickRequests] = useState(0);
  const order = steppableRaids(raids);
  const previous = neighbourOf(order, raidId, -1);
  const following = neighbourOf(order, raidId, 1);

  const step = (next: string | undefined) => {
    if (next !== undefined) {
      void navigate(pathOf(next, tab));
    }
  };

  const onSelectTab = (next: RaidTab) => {
    void navigate(pathOf(raidId, next), { replace: true });
  };

  return {
    hasStepper: order.length > 1,
    hasPrevious: previous !== undefined,
    hasNext: following !== undefined,
    onPrevious: () => {
      step(previous);
    },
    onNext: () => {
      step(following);
    },
    onSelectTab,
    onOpenRecord: () => {
      onSelectTab("record");
    },
    pickRequests,
    onPickFromLoot: () => {
      setPickRequests((count) => count + 1);
      onSelectTab("loot");
      requestAnimationFrame(() => {
        document.querySelector<HTMLInputElement>(".loot-main input")?.focus();
      });
    }
  };
}

/** The player's yes or no to this raid. */
export function useRaidAnswer(raidId: string) {
  const toast = useToast();
  const setStanding = useSetAttendanceMutation();

  const answer = (choice: "in" | "out") => {
    setStanding.mutate([raidId, choice], {
      onSuccess: () => {
        toast(choice === "in" ? COPY.signedUp : COPY.cantMakeIt);
      },
      onError: (err) => {
        toast(err.message);
      }
    });
  };

  return {
    isAnswerPending: setStanding.isPending,
    onAnswerIn: () => {
      answer("in");
    },
    onAnswerOut: () => {
      answer("out");
    }
  };
}

export function useRaidDialogs() {
  const [isCantOpen, setCantOpen] = useState(false);
  const [isAddonOpen, setAddonOpen] = useState(false);
  const [isEndOpen, setEndOpen] = useState(false);
  const [isContinueOpen, setContinueOpen] = useState(false);
  const [isCallOpen, setCallOpen] = useState(false);
  const [isSplitOpen, setSplitOpen] = useState(false);
  const [params] = useSearchParams();
  // a new raid, and an old Organize link, open the raid with the leader's drawer already out
  const [isRunOpen, setRunOpen] = useState(() => params.get("run") === "1");

  return {
    isCantOpen,
    onOpenCant: () => {
      setCantOpen(true);
    },
    onCloseCant: () => {
      setCantOpen(false);
    },
    isEndOpen,
    onOpenEnd: () => {
      setEndOpen(true);
    },
    onCloseEnd: () => {
      setEndOpen(false);
    },
    isContinueOpen,
    onOpenContinue: () => {
      setContinueOpen(true);
    },
    onCloseContinue: () => {
      setContinueOpen(false);
    },
    isCallOpen,
    onOpenCall: () => {
      setCallOpen(true);
    },
    onCloseCall: () => {
      setCallOpen(false);
    },
    isSplitOpen,
    onOpenSplit: () => {
      setSplitOpen(true);
    },
    onCloseSplit: () => {
      setSplitOpen(false);
    },
    isRunOpen,
    onOpenRun: () => {
      setRunOpen(true);
    },
    onCloseRun: () => {
      setRunOpen(false);
    },
    isAddonOpen,
    onOpenAddon: () => {
      setAddonOpen(true);
    },
    onCloseAddon: () => {
      setAddonOpen(false);
    }
  };
}

export function useRaidPage(): IRaidPageView | null {
  const { raidId = "", tab: tabParam } = useParams();
  const { data: session } = useSession();
  const { data: character } = useCharacter();
  const { data: raids } = useRaidList();
  const { data: plan } = useRaidPlan(raidId);
  const { data: reserves } = useReserves(raidId);
  const { data: loot } = useRaidLoot(raidId);
  const { data: requests } = useBossRequests(raidId);
  // leaders run the raid from here too: who plays first, and after the raid, who came
  const can = permissionsOf(session);
  const listed = raids?.find((raid) => raid.raidId === raidId);
  const played = listed?.finished === true;
  // a raid that is over has a record to open, and so has one whose report a leader pasted before ending it
  const { data: record } = useRaidRecord(raidId);
  const hasRecord = played || record?.hasReport === true;
  const tab = tabOf(
    tabParam,
    can.attendance && played,
    hasRecord,
    (plan?.teams ?? null) !== null
  );
  const navigation = useRaidNavigation(raidId, tab, raids ?? []);
  const answer = useRaidAnswer(raidId);
  const dialogs = useRaidDialogs();
  const raidLink = useCopyRaidLink(raidId);
  // a leader sees who the bot cannot tell about the raid, while there is still something to tell
  const reach = useUnreachable(raidId, session?.isLeader === true && !played);

  if (!session || !character || !plan || !reserves || !raids) {
    return null;
  }

  // an ended raid is a record: nobody is moved, held or asked any more
  const editRole = played ? null : editRoleOf(session.role);
  const live = isLive(plan.raid.status, reserves.started, played);

  // the link invites only while the raid is open, so only then is it offered
  const onCopyLink =
    raidLink.visible && invitesStill(plan.raid.status, played)
      ? raidLink.copy
      : null;

  return {
    ...navigation,
    ...answer,
    ...dialogs,
    raidId,
    onCopyLink,
    hasTools: can.attendance || onCopyLink !== null,
    tab,
    can,
    plan,
    loot,
    character,
    reserves,
    requests: requests ?? [],
    attendanceRaid: tab === "attendance" ? listed : undefined,
    played,
    hasRecord,
    hasHoldsNotice: tab !== "loot" && tab !== "record",
    hasRequestsToAnswer: session.isLeader && !played,
    reach:
      session.isLeader && !played && !reserves.started ? reach.data : undefined,
    live,
    onEnd: live && can.plan ? dialogs.onOpenEnd : null,
    onCall: plan.raid.canCall === true ? dialogs.onOpenCall : null,
    onSplit: plan.raid.canSplit === true ? dialogs.onOpenSplit : null,
    isOverfull: overfullText(plan) !== null,
    teams: plan.teams ?? null,
    onContinue:
      plan.night?.canContinue === true ? dialogs.onOpenContinue : null,
    // the gear a raid asks for is a leader's to set, until the raid is over
    onRun: can.plan && !played ? dialogs.onOpenRun : null,
    isRunOpen: dialogs.isRunOpen && can.plan && !played,
    onCloseRun: dialogs.onCloseRun,
    // leaders and helpers come to this tab to see who reserved what; members to pick, until the lock
    opensOnReserves: can.attendance,
    isLeader: session.isLeader,
    // holds are a leader's choice until the raid starts; after that they are frozen, like reserves
    canHold: editRole === "leader" && !reserves.started,
    editRole,
    standing: standingOf(plan.yourStanding)
  };
}
