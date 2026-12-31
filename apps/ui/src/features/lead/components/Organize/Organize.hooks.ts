import { useSearchParams } from "react-router-dom";

import { runRaidPath } from "@/features/lead/components/Organize/Organize.utils";

/** Where the old Organize address goes: the raid it named, or the list of raids. */
export function useOrganizeTarget(): string {
  const [params] = useSearchParams();

  return runRaidPath(params.get("raid"));
}
