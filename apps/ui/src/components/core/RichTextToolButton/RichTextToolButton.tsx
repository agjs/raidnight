/**
 * One tool of the rules toolbar: an icon button that shows whether its formatting is on.
 */
import { useKeepFocusOnPress } from "@/components/core/RichTextToolButton/RichTextToolButton.hooks";
import type { IRichTextToolButtonProps } from "@/components/core/RichTextToolButton/RichTextToolButton.types";
import { Button } from "@/components/ui/Button/index";
import { Icon } from "@/components/ui/Icon/index";

export function RichTextToolButton({
  icon,
  label,
  active,
  disabled = false,
  onRun
}: IRichTextToolButtonProps) {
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

export default RichTextToolButton;
