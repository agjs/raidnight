/**
 * How the stories lay their examples out: `Specimens` is a wrapping row (or a column) of them, `Specimen` one
 * example under its name. Used only by `*.stories.tsx`.
 */
import type { ReactNode } from "react";

import { cn } from "@/lib/classnames/cn";

interface ISpecimensProps {
  /** One under the other, each as wide as the story's column. */
  stacked?: boolean;
  /** A narrow column, as wide as a drawer or a side list. */
  narrow?: boolean;
  children: ReactNode;
}

interface ISpecimenProps {
  label: string;
  /** The example takes the whole width, as a row or a table does. */
  wide?: boolean;
  children: ReactNode;
}

export function Specimens({
  stacked = false,
  narrow = false,
  children
}: ISpecimensProps) {
  return (
    <div
      className={cn(
        "flex gap-x-8 gap-y-7",
        stacked ? "flex-col" : "flex-wrap items-start",
        narrow ? "max-w-[420px]" : "max-w-[920px]"
      )}
    >
      {children}
    </div>
  );
}

export function Specimen({ label, wide = false, children }: ISpecimenProps) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-col gap-2",
        wide ? "w-full" : "items-start"
      )}
    >
      <span className='text-[11.5px] font-semibold tracking-[.04em] text-dim uppercase'>
        {label}
      </span>
      {children}
    </div>
  );
}
