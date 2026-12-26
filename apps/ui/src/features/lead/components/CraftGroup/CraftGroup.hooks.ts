import type {
  ICraftGroupProps,
  ICraftGroupView
} from "@/features/lead/components/CraftGroup/CraftGroup.types";
import { groupViewOf } from "@/features/lead/components/CraftGroup/CraftGroup.utils";

/** One group of the guide as the view draws it: its header and each item with its stand-ins. */
export function useCraftGroup({ group }: ICraftGroupProps): ICraftGroupView {
  return groupViewOf(group);
}
