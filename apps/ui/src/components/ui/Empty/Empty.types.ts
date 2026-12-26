import type { ReactNode } from "react";

import type { IconName } from "@/components/ui/Icon/index";

export interface IEmptyProps {
  icon: IconName;
  title: string;
  children?: ReactNode;
  actions?: ReactNode;
}
