// Priorities: presets, factor steppers, a saved preset of your own, and a preview of who comes in.
import { usePrioritiesGate } from "@/features/lead/components/Priorities/Priorities.hooks";
import type {
  IPrioritiesProps,
  IPrioritiesViewProps
} from "@/features/lead/components/Priorities/Priorities.types";
import { PriorityForm } from "@/features/lead/components/PriorityForm/index";

export function PrioritiesView({ view }: IPrioritiesViewProps) {
  if (view === undefined) {
    return null;
  }

  return (
    <PriorityForm
      key={view.formKey}
      raidId={view.raidId}
      raidName={view.raidName}
      size={view.size}
      priorities={view.priorities}
      candidates={view.candidates}
    />
  );
}

export function Priorities({ raidId }: IPrioritiesProps) {
  const view = usePrioritiesGate(raidId);

  return <PrioritiesView view={view} />;
}

export default Priorities;
