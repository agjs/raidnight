import { COPY } from "@/features/raid/components/RecordBosses/RecordBosses.constants";
import type {
  IRecordBossItem,
  IRecordBossesProps
} from "@/features/raid/components/RecordBosses/RecordBosses.types";
import { bossNote } from "@/features/raid/components/RecordBosses/RecordBosses.utils";

/** The whole raid first, then the bosses in the order they were fought. */
export function useRecordBosses({
  bosses,
  selected,
  onSelect
}: IRecordBossesProps): IRecordBossItem[] {
  return [
    {
      key: "whole",
      name: COPY.whole,
      ordinal: null,
      note: null,
      isOn: selected === null,
      onSelect: () => {
        onSelect(null);
      }
    },
    ...bosses.map((boss, index) => ({
      key: boss.key,
      name: boss.name,
      ordinal: index + 1,
      note: bossNote(boss),
      isOn: selected === boss.key,
      onSelect: () => {
        onSelect(boss.key);
      }
    }))
  ];
}
