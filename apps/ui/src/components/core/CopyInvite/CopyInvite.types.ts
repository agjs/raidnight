import type { IButtonProps } from "@/components/ui/Button/index";

export interface ICopyInviteProps {
  variant?: IButtonProps["variant"];
  label?: string;
  /** A raid's page passes its raid: the link then joins the community and opens that raid. */
  raidId?: string;
}

export interface ICopyInviteButtonProps {
  variant: IButtonProps["variant"];
  label: string;
  onCopy: () => void;
}
