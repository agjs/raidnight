import { cn } from "@/lib/classnames/cn";

import { LootCard } from "@/features/raid/components/LootCard/index";
import { LootListRow } from "@/features/raid/components/LootListRow/index";
import { useLootRowList } from "@/features/raid/components/LootRowList/LootRowList.hooks";
import type { ILootRowListProps } from "@/features/raid/components/LootRowList/LootRowList.types";

const CARDS =
  "mb-3.5 grid grid-cols-[repeat(auto-fill,minmax(264px,1fr))] gap-3.5";

export function LootRowList(props: ILootRowListProps) {
  const { rowContext } = props;
  const { isCards, entries } = useLootRowList(props);
  const Row = isCards ? LootCard : LootListRow;
  const items = entries.map(({ key, row }) => (
    <Row key={key} row={row} {...rowContext} />
  ));

  return <div className={cn(isCards ? CARDS : "mb-2")}>{items}</div>;
}

export default LootRowList;
