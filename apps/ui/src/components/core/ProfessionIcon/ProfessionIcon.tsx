/**
 * A painted profession icon from the sheet in public/profession-icons.png (4 by 4, made by tools/art).
 */
import { cn } from "@/lib/classnames/cn";

import { useProfessionIconStyle } from "@/components/core/ProfessionIcon/ProfessionIcon.hooks";
import type { IProfessionIconProps } from "@/components/core/ProfessionIcon/ProfessionIcon.types";

export function ProfessionIcon({
  name,
  size = 44,
  className
}: IProfessionIconProps) {
  const style = useProfessionIconStyle(name, size);

  return (
    <span
      className={cn(
        "inline-block flex-none rounded-xl bg-[url(/profession-icons.png)] bg-[length:400%_400%] bg-no-repeat mix-blend-lighten",
        className
      )}
      aria-hidden='true'
      style={style}
    />
  );
}

export default ProfessionIcon;
