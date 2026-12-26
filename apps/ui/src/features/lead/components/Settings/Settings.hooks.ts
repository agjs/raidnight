import { useSettings } from "@/features/lead/Lead.settings.queries";
import type { ILeaderSettings } from "@/features/lead/Lead.types";

/** The saved rules once they have loaded; undefined until then. */
export function useLoadedSettings(): ILeaderSettings | undefined {
  const { data } = useSettings();

  return data;
}
