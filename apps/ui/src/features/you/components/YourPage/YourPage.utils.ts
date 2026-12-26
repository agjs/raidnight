import { PARTS } from "@/features/you/components/YourPage/YourPage.constants";
import type {
  IYourPageTabView,
  YourPart
} from "@/features/you/components/YourPage/YourPage.types";

/** The part named in the address, or the profile when the address names none that exists. */
export function partFrom(value: string | undefined): YourPart {
  const found = PARTS.find((p) => p.id === value);

  return found?.id ?? "profile";
}

/** The tabs of the page, with the open one marked `on`. */
export function tabsFor(current: YourPart): IYourPageTabView[] {
  return PARTS.map((p) => ({
    id: p.id,
    label: p.label,
    icon: p.icon,
    to: p.id === "profile" ? "/me" : `/me/${encodeURIComponent(p.id)}`,
    on: p.id === current
  }));
}
