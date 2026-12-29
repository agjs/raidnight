import type { IButtonProps } from "@/components/ui/Button/index";

export interface ICopyInviteProps {
  variant?: IButtonProps["variant"];
  label?: string;
}

export interface ICopyInviteButtonProps {
  variant: IButtonProps["variant"];
  label: string;
  onCopy: () => void;
}
