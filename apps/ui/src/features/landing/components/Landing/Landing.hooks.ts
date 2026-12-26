import { useDevUsers } from "@/lib/auth/Auth.queries";
import { discordLoginUrl } from "@/lib/auth/Auth.urls";

import type { ILandingView } from "@/features/landing/components/Landing/Landing.types";
import {
  buildCreed,
  buildSteps,
  isDirectSignIn
} from "@/features/landing/components/Landing/Landing.utils";

export function useLandingPage(): ILandingView {
  const { data: devUsers } = useDevUsers();

  return {
    directSignIn: isDirectSignIn(devUsers?.length),
    discordUrl: discordLoginUrl(),
    steps: buildSteps(),
    creed: buildCreed()
  };
}
