import type { IProfileBodyLayout } from "@/components/core/ProfileBody/ProfileBody.types";

export function useProfileBodyLayout(full: boolean): IProfileBodyLayout {
  if (full) {
    return "page";
  }

  return "drawer";
}
