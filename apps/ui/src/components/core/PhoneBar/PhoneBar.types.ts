import type { IconName } from "@/components/ui/Icon/index";

export interface IPhoneBarItem {
  to: string;
  label: string;
  icon: IconName;
  isOn: boolean;
}
