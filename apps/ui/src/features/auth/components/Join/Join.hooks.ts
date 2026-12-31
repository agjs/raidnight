import { useEffect } from "react";
import { useParams, useSearchParams } from "react-router-dom";

import { useAuthMethods } from "@/lib/auth/Auth.queries";
import { discordLoginUrl, joinLoginUrl } from "@/lib/auth/Auth.urls";
import { go } from "@/lib/community/community";
import { raidIdOf } from "@/lib/raid/entry";
import { useSession } from "@/lib/session/Session.queries";

import { useToast } from "@/components/ui/Toast/index";

import { useJoinByInviteMutation } from "@/features/auth/Auth.mutations";
import {
  useJoin,
  useRaidHome,
  useRaidInvitation
} from "@/features/auth/Auth.queries";
import { fetchRaidHome } from "@/features/auth/Auth.raid.queries";
import type {
  IJoinInviteView,
  IJoinPageView,
  IRaidInvitationProps
} from "@/features/auth/components/Join/Join.types";
import {
  aboutText,
  buildJoinSteps,
  communityNameOf,
  invalidHeading,
  invitationCap,
  joinLanding,
  memberLine,
  memberRaidPath,
  refusedPath
} from "@/features/auth/components/Join/Join.utils";

/**
 * A raid invite opened by someone already in the raid's community: the address of the raid, which the page goes
 * straight to. `checking` is true until that is known, so the invitation does not flash first.
 */
function useMemberRaid(
  raidId: string | null,
  signedIn: boolean,
  invite: ReturnType<typeof useJoin>,
  idle: boolean
) {
  const home = useRaidHome(raidId, signedIn);
  const asked = signedIn && raidId !== null;
  const settled = invite.isSuccess || invite.isError;
  const path =
    asked && settled && idle
      ? memberRaidPath(raidId, home.data, invite.data)
      : null;

  useEffect(() => {
    if (path !== null) {
      go(path);
    }
  }, [path]);

  return { checking: (asked && home.isPending) || path !== null };
}

/** The invite page's view: a link that no longer works, or the invitation itself. Null while loading. */
export function useJoinPage(): IJoinPageView | null {
  const { code = "" } = useParams();
  const [params] = useSearchParams();
  // a raid invite: the community's invite with the raid to land on
  const raidId = raidIdOf(params.get("raid"));
  const invite = useJoin(code);
  const { data, isSuccess, isError } = invite;
  const { data: session } = useSession();
  const { data: methods } = useAuthMethods();
  const join = useJoinByInviteMutation();
  const toast = useToast();
  const signedIn = session?.signedIn === true;
  const memberRaid = useMemberRaid(raidId, signedIn, invite, join.isIdle);

  if (!session || memberRaid.checking) {
    return null;
  }

  if (!isSuccess) {
    // still loading when neither flag is set; otherwise the check itself failed
    if (!isError) {
      return null;
    }

    return { kind: "invalid", heading: invalidHeading(false), signedIn };
  }

  if (!data.valid) {
    return {
      kind: "invalid",
      heading: invalidHeading(data.reason === "expired"),
      signedIn
    };
  }

  const community = data.community;
  const known = signedIn && session.setupDone;

  const onJoin = () => {
    join.mutate([{ code }], {
      onSuccess: ({ slug }) => {
        // now a member, so the raid says where it is: only a raid of this community is opened
        void fetchRaidHome(raidId).then((raidHome) => {
          go(joinLanding(slug, raidId, raidHome));
        });
      },
      onError: (err) => {
        toast(err.message);
      }
    });
  };

  return {
    kind: "invite",
    cap: invitationCap(raidId),
    name: communityNameOf(community?.name),
    crest: community?.crest ?? undefined,
    memberLine: memberLine(community?.members ?? 0),
    aboutText: aboutText(community?.about),
    signedIn,
    loginUrl: joinLoginUrl(code, raidId),
    joinsServer: methods?.homeServer === true,
    isJoining: join.isPending,
    onJoin,
    steps: buildJoinSteps(signedIn, known)
  };
}

/**
 * The invitation of a raid's own link, for a signed-in person who is not in the raid's community: the same page an
 * invite link shows. Joining makes them a member where they stand, so the raid (or setup on the way to it) takes
 * the invitation's place. A link that does not invite them leaves for the community's address, which shows a
 * private community as not found. Null while loading and while leaving.
 */
export function useRaidInvitationPage({
  raidId,
  slug
}: IRaidInvitationProps): IJoinInviteView | null {
  const { data, isError } = useRaidInvitation(raidId, slug);
  const { data: session } = useSession();
  const join = useJoinByInviteMutation();
  const toast = useToast();
  const isRefused = isError || data?.valid === false;

  useEffect(() => {
    if (isRefused) {
      go(refusedPath(slug));
    }
  }, [isRefused, slug]);

  if (!session || data?.valid !== true) {
    return null;
  }

  const community = data.community;

  return {
    kind: "invite",
    cap: invitationCap(raidId),
    name: communityNameOf(community?.name),
    crest: community?.crest ?? undefined,
    memberLine: memberLine(community?.members ?? 0),
    aboutText: aboutText(community?.about),
    signedIn: true,
    loginUrl: discordLoginUrl(raidId),
    joinsServer: false,
    isJoining: join.isPending,
    onJoin: () => {
      join.mutate([{ raidId, slug }], {
        onError: (err) => {
          toast(err.message);
        }
      });
    },
    steps: buildJoinSteps(true, session.setupDone)
  };
}
