// The buttons of a step's toolbar, in the order they were given.
import { Button } from "@/components/ui/Button/index";
import { Icon } from "@/components/ui/Icon/index";

import { useOrganizeActions } from "@/features/lead/components/OrganizeActions/OrganizeActions.hooks";
import type { IOrganizeActionsProps } from "@/features/lead/components/OrganizeActions/OrganizeActions.types";

export function OrganizeActions(props: IOrganizeActionsProps) {
  const view = useOrganizeActions(props);

  return view.actions.map((action) => (
    <Button
      key={action.key}
      variant={action.variant}
      size={action.size}
      disabled={action.isDisabled}
      onClick={action.onClick}
    >
      <Icon name={action.icon} />
      {action.label}
    </Button>
  ));
}

export default OrganizeActions;
