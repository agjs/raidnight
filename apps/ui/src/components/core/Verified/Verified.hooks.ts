import { COPY } from "@/components/core/ProfilePage/ProfilePage.constants";
import type { IVerifiedView } from "@/components/core/Verified/Verified.types";

/** The words of the mark: what it means, and the label read by screen readers. */
export function useVerifiedView(): IVerifiedView {
  return { title: COPY.verifiedTitle, label: COPY.verified };
}
