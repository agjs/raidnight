import { Icon, RoleIcon } from "@/components/ui/Icon/index";
import { Row } from "@/components/ui/Row/index";

import { useLineUpMenuRow } from "@/features/raid/components/LineUpMenuRow/LineUpMenuRow.hooks";
import type { ILineUpMenuRowProps } from "@/features/raid/components/LineUpMenuRow/LineUpMenuRow.types";

/** One move in a line-up menu: its icon, then the words the move's row holds. */
export function LineUpMenuRow(props: ILineUpMenuRowProps) {
  const view = useLineUpMenuRow(props);

  return (
    <Row
      variant='menu'
      compact
      role='menuitem'
      disabled={view.disabled}
      onClick={view.onClick}
    >
      {props.roleIcon !== null && <RoleIcon role={props.roleIcon} />}
      {props.roleIcon === null && <Icon name={props.iconName} />}
      <span>{props.children}</span>
    </Row>
  );
}

export default LineUpMenuRow;
