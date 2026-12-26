import { useReadiness } from "@/features/lead/Lead.raids.queries";
import type {
  IReadyProps,
  IReadyView
} from "@/features/lead/components/Organize/Organize.types";
import { readyView } from "@/features/lead/components/Organize/Ready/Ready.utils";

export function useReady({ raidId }: IReadyProps): IReadyView {
  const { data } = useReadiness(raidId);

  return readyView(data?.players ?? []);
}
