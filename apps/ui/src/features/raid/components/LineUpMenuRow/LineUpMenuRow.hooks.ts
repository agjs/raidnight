import type {
  ILineUpMenuRowProps,
  ILineUpMenuRowView
} from "@/features/raid/components/LineUpMenuRow/LineUpMenuRow.types";

export function useLineUpMenuRow({
  disabled,
  onSelect
}: ILineUpMenuRowProps): ILineUpMenuRowView {
  return { disabled, onClick: onSelect };
}
