import { useSession } from "@/lib/session/Session.queries";

import {
  FACTS,
  MOMENTS
} from "@/features/how-it-works/components/HowItWorks/HowItWorks.constants";
import type { IHowItWorksView } from "@/features/how-it-works/components/HowItWorks/HowItWorks.types";
import {
  nextStepOf,
  threadOf
} from "@/features/how-it-works/components/HowItWorks/HowItWorks.utils";

/** The page reads the same for everyone; only its last step knows whether the reader is signed in. */
export function useHowItWorks(): IHowItWorksView {
  const { data: session } = useSession();

  return {
    entries: threadOf(MOMENTS),
    facts: FACTS,
    next: nextStepOf(session?.signedIn === true)
  };
}
