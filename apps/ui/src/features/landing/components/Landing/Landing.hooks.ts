import { useSearchParams } from "react-router-dom";

import { useAuthMethods, useDevUsers } from "@/lib/auth/Auth.queries";
import { discordLoginUrl, signInPath } from "@/lib/auth/Auth.urls";
import { raidIdOf } from "@/lib/raid/entry";

import type { ILandingView } from "@/features/landing/components/Landing/Landing.types";
import {
  buildCreed,
  buildSteps,
  isDirectSignIn
} from "@/features/landing/components/Landing/Landing.utils";

export function useLandingPage(): ILandingView {
  const { data: devUsers } = useDevUsers();
  const { data: methods } = useAuthMethods();
  const [params] = useSearchParams();
  // a raid link that needed a sign-in first: the raid comes along
  const raidId = raidIdOf(params.get("raid"));

  return {
    directSignIn: isDirectSignIn(devUsers?.length),
    discordUrl: discordLoginUrl(raidId),
    signInPath: signInPath(raidId),
    joinsServer: methods?.homeServer === true,
    steps: buildSteps(),
    creed: buildCreed()
  };
}
