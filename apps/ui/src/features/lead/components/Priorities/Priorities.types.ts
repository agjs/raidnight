import type {
  IRosterCandidate,
  IPriorities as PrioritiesData
} from "@/lib/raid/Raid.types";

export interface IPrioritiesProps {
  raidId: string;
}

/** The priorities form's inputs, once the priorities, the roster and the raid have all loaded. */
export interface IPrioritiesGate {
  formKey: string;
  raidId: string;
  raidName: string;
  size: number;
  priorities: PrioritiesData;
  candidates: IRosterCandidate[];
}

export interface IPrioritiesViewProps {
  view: IPrioritiesGate | undefined;
}
