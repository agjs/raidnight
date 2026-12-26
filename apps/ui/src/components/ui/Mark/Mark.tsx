/**
 * A status label with a coloured dot, such as "You are in" or "Not counted".
 */
import { useMarkClassName } from "@/components/ui/Mark/Mark.hooks";
import type { IMarkProps } from "@/components/ui/Mark/Mark.types";

export function Mark({ tone = "", children }: IMarkProps) {
  const className = useMarkClassName(tone);

  return <span className={className}>{children}</span>;
}

export default Mark;
