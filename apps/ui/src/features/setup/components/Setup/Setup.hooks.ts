import { useSearchParams } from "react-router-dom";

import { useCalendar } from "@/lib/calendar/Calendar.queries";
import { useSpecs } from "@/lib/catalog/Catalog.queries";
import { useCharacter, useSession } from "@/lib/session/Session.queries";

import type { ISetupData } from "@/features/setup/components/Setup/Setup.types";
import {
  blankCharacter,
  isAddingCharacter,
  startStepOf
} from "@/features/setup/components/Setup/Setup.utils";

/**
 * The data the flow starts from, or null while any of it is still loading.
 */
export function useSetupData(): ISetupData | null {
  const { data: character } = useCharacter();
  const { data: specs } = useSpecs();
  const { data: calendar } = useCalendar();
  const { data: session } = useSession();
  const [params] = useSearchParams();
  const adding = isAddingCharacter(params.get("new"));

  if (!character || !specs || !calendar || !session) {
    return null;
  }

  return {
    initial: adding ? blankCharacter(character) : character,
    specs,
    usual: calendar.usual,
    adding,
    startStep: startStepOf(session.timesDue, adding)
  };
}
