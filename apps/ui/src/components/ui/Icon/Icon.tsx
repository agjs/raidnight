// The small line icons from the prototype. Drawn here so the app loads no icon set.
import {
  useIconMarkup,
  useRoleIconName
} from "@/components/ui/Icon/Icon.hooks";
import type {
  IIconProps,
  IRoleIconProps
} from "@/components/ui/Icon/Icon.types";
import { iconClass } from "@/components/ui/Icon/Icon.utils";

export type { IconName } from "@/components/ui/Icon/Icon.types";

export function Icon({ name, ...look }: IIconProps) {
  const markup = useIconMarkup(name);

  return (
    <svg
      className={iconClass(look)}
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      strokeWidth={2}
      strokeLinecap='round'
      strokeLinejoin='round'
      aria-hidden='true'
      dangerouslySetInnerHTML={markup}
    />
  );
}

export function RoleIcon({ role }: IRoleIconProps) {
  const name = useRoleIconName(role);

  return <Icon name={name} />;
}

export default Icon;
