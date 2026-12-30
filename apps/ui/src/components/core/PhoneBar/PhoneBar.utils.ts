import {
  PHONE_BAR_COPY,
  PHONE_SECTIONS,
  YOU_PATH,
  YOU_PATHS
} from "@/components/core/PhoneBar/PhoneBar.constants";
import type { IPhoneBarItem } from "@/components/core/PhoneBar/PhoneBar.types";

function isUnder(pathname: string, path: string): boolean {
  return pathname === path || pathname.startsWith(`${path}/`);
}

/** The bar's items for the page that is open: exactly one is on, and You is on for every page it leads to. */
export function phoneBarItems(pathname: string): IPhoneBarItem[] {
  const isYou = YOU_PATHS.some((path) => isUnder(pathname, path));
  const sections = PHONE_SECTIONS.map((section) => ({
    ...section,
    isOn: !isYou && isUnder(pathname, section.to)
  }));

  return [
    ...sections,
    { to: YOU_PATH, label: PHONE_BAR_COPY.you, icon: "users", isOn: isYou }
  ];
}
