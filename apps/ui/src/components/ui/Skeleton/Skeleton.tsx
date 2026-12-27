/**
 * The outline of what is still on its way: soft bars where a page's heading and its list will be, breathing slowly
 * on the page's own ground. It says "Loading" once to a screen reader and shows it nothing else. Its look is closed:
 * no `className`, no `style`. It is drawn at once; `Loading` (components/core) is what decides when a page shows it,
 * so no page does.
 */
import { cn } from "@/lib/classnames/cn";

import {
  SKELETON_CLASS,
  SKELETON_COPY,
  SKELETON_ROWS,
  skeletonVariants
} from "@/components/ui/Skeleton/Skeleton.constants";
import type { ISkeletonProps } from "@/components/ui/Skeleton/Skeleton.types";

function Heading() {
  return (
    <span className={SKELETON_CLASS.heading}>
      <span className={SKELETON_CLASS.cap} />
      <span className={SKELETON_CLASS.title} />
      <span className={SKELETON_CLASS.sentence} />
    </span>
  );
}

function Rows() {
  return SKELETON_ROWS.map((row) => (
    <span key={row.about} className={SKELETON_CLASS.row}>
      <span className={SKELETON_CLASS.face} />
      <span className={cn(SKELETON_CLASS.name, row.name)} />
      <span className={cn(SKELETON_CLASS.about, row.about)} />
      <span className={SKELETON_CLASS.end} />
    </span>
  ));
}

export function Skeleton({ variant = "page" }: ISkeletonProps) {
  return (
    <div className={skeletonVariants({ variant })} role='status'>
      <span className='sr-only'>{SKELETON_COPY.loading}</span>
      <span className='block' aria-hidden='true'>
        {variant === "page" && <Heading />}
        <Rows />
      </span>
    </div>
  );
}

export default Skeleton;
