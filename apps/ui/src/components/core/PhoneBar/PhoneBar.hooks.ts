import { useLocation } from "react-router-dom";

import type { IPhoneBarItem } from "@/components/core/PhoneBar/PhoneBar.types";
import { phoneBarItems } from "@/components/core/PhoneBar/PhoneBar.utils";

export function usePhoneBar(): IPhoneBarItem[] {
  const { pathname } = useLocation();

  return phoneBarItems(pathname);
}
