import type { IconName } from "@/components/ui/Icon/index";

export interface IRulesToolButtonProps {
  icon: IconName;
  label: string;
  active: boolean;
  disabled?: boolean;
  onRun: () => void;
}
