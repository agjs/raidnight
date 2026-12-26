import { useState } from "react";

import type {
  ICraftMakersProps,
  ICraftMakersView
} from "@/features/lead/components/CraftMakers/CraftMakers.types";
import { buildMakersView } from "@/features/lead/components/CraftMakers/CraftMakers.utils";

/** A few makers by name, each opening that player's page; the count of the rest shows them all in place when pressed. */
export function useCraftMakers({
  makers
}: ICraftMakersProps): ICraftMakersView {
  const [isExpanded, setIsExpanded] = useState(false);

  const onToggle = () => {
    setIsExpanded(!isExpanded);
  };

  return buildMakersView(makers, isExpanded, onToggle);
}
