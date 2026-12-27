import type { VariantProps } from "class-variance-authority";

import type { skeletonVariants } from "@/components/ui/Skeleton/Skeleton.constants";

export type SkeletonVariant = NonNullable<
  VariantProps<typeof skeletonVariants>["variant"]
>;

export interface ISkeletonProps {
  /** `page` is a page's heading over a list; `rows` is the list alone, for a part of a page under its heading. */
  variant?: SkeletonVariant;
}
