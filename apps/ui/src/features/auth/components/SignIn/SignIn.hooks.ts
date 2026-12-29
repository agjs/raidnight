import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import { useAuthMethods, useDevUsers } from "@/lib/auth/Auth.queries";
import { discordLoginUrl } from "@/lib/auth/Auth.urls";
import { raidIdOf, raidOr } from "@/lib/raid/entry";

import { useDevSignInMutation } from "@/features/auth/Auth.mutations";
import type { ISignInView } from "@/features/auth/components/SignIn/SignIn.types";
import {
  hasDevUsers,
  hasDiscordMethod
} from "@/features/auth/components/SignIn/SignIn.utils";

/**
 * The sign-in step. Development servers offer their sample users, with Discord above them when it is set up;
 * production has no step of its own, so it goes straight to Discord. Null while loading, or while production hands over to Discord.
 */
export function useSignInPage(): ISignInView | null {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  // a raid link that needed a sign-in first: the raid is where signing in ends
  const raidId = raidIdOf(params.get("raid"));
  const devSignIn = useDevSignInMutation();
  const { data: devUsers, isSuccess } = useDevUsers();
  const { data: methods } = useAuthMethods();
  const discord = hasDiscordMethod(methods);

  const straightToDiscord = isSuccess && !hasDevUsers(devUsers);

  useEffect(() => {
    // replace, so Back from Discord returns to the front page and not to a page that sends you forward again
    if (straightToDiscord) {
      window.location.replace(discordLoginUrl(raidId));
    }
  }, [straightToDiscord, raidId]);

  if (!isSuccess) {
    return null;
  }

  if (hasDevUsers(devUsers)) {
    return {
      kind: "devUsers",
      hasDiscord: discord,
      discordUrl: discordLoginUrl(raidId),
      joinsServer: methods?.homeServer === true,
      isPicking: devSignIn.isPending,
      users: devUsers.map((user) => ({
        id: user.id,
        name: user.name,
        role: user.role,
        onPick: () => {
          devSignIn.mutate([user.id], {
            onSuccess: () => {
              void navigate(raidOr(raidId, "/"));
            }
          });
        }
      }))
    };
  }

  return null;
}
