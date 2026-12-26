import { useParams } from "react-router-dom";

import { joinLoginUrl } from "@/lib/auth/Auth.urls";
import { communityPath, go } from "@/lib/community/community";
import { useSession } from "@/lib/session/Session.queries";

import { useToast } from "@/components/ui/Toast/index";

import { useJoinByInviteMutation } from "@/features/auth/Auth.mutations";
import { useJoin } from "@/features/auth/Auth.queries";
import type { IJoinPageView } from "@/features/auth/components/Join/Join.types";
import {
  aboutText,
  buildJoinSteps,
  communityNameOf,
  invalidHeading,
  memberLine
} from "@/features/auth/components/Join/Join.utils";

/** The invite page's view: a link that no longer works, or the invitation itself. Null while loading. */
export function useJoinPage(): IJoinPageView | null {
  const { code = "" } = useParams();
  const { data, isSuccess, isError } = useJoin(code);
  const { data: session } = useSession();
  const join = useJoinByInviteMutation();
  const toast = useToast();

  if (!session) {
    return null;
  }

  const signedIn = session.signedIn;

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
    join.mutate([code], {
      onSuccess: ({ slug }) => {
        go(communityPath(slug));
      },
      onError: (err) => {
        toast(err.message);
      }
    });
  };

  return {
    kind: "invite",
    name: communityNameOf(community?.name),
    crest: community?.crest ?? undefined,
    memberLine: memberLine(community?.members ?? 0),
    aboutText: aboutText(community?.about),
    signedIn,
    loginUrl: joinLoginUrl(code),
    isJoining: join.isPending,
    onJoin,
    steps: buildJoinSteps(signedIn, known)
  };
}
