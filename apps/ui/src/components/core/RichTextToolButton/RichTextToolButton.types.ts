import type { IconName } from "@/components/ui/Icon/index";

export interface IRichTextToolButtonProps {
  icon: IconName;
  label: string;
  active: boolean;
  disabled?: boolean;
  onRun: () => void;
}
