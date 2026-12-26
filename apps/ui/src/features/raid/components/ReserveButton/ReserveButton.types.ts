import type { IReserveState } from "@/lib/raid/Raid.types";

export interface IReserveButtonProps {
  raidId: string;
  itemId: number;
  itemName: string;
  reserves: IReserveState;
  canEquip: boolean;
  cls: string;
}

export interface IReserveButtonView {
  label: string;
  buttonVariant: "primary" | "steel";
  isDisabled: boolean;
  handleClick: () => void;
}
