import type {
  ILootNavProps,
  INavButton
} from "@/features/raid/components/LootNav/LootNav.types";

export function useLootNav({ filterItems, kindItems }: ILootNavProps): {
  filterButtons: INavButton[];
  kindButtons: INavButton[];
} {
  return { filterButtons: filterItems, kindButtons: kindItems };
}
