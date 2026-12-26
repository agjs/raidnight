import { COPY } from "@/features/lead/components/RemovedMembers/RemovedMembers.constants";

export function removedOnLabel(removedAt: string): string {
  const day = new Date(removedAt).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });

  return `${COPY.removedOnPrefix}${day}`;
}

export function restoredMessage(name: string): string {
  return `${name}${COPY.restoredSuffix}`;
}
