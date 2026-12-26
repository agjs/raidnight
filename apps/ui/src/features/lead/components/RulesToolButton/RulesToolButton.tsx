/**
 * One tool of the rules toolbar: an icon button that shows whether its formatting is on.
 */
import { Button } from "@/components/ui/Button/index";
import { Icon } from "@/components/ui/Icon/index";

import { useKeepFocusOnPress } from "@/features/lead/components/RulesToolButton/RulesToolButton.hooks";
import type { IRulesToolButtonProps } from "@/features/lead/components/RulesToolButton/RulesToolButton.types";

export function RulesToolButton({
  icon,
  label,
  active,
  disabled = false,
  onRun
}: IRulesToolButtonProps) {
  const keepFocus = useKeepFocusOnPress();

  return (
    <Button
      variant='ghost'
      size='icon'
      on={active}
      title={label}
      aria-label={label}
      disabled={disabled}
      onMouseDown={keepFocus}
      onClick={onRun}
    >
      <Icon name={icon} />
    </Button>
  );
}

export default RulesToolButton;
