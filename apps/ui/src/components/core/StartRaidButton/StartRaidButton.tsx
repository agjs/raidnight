// "Start a raid", for leaders only: opens the drawer and then the new raid's own page. Shows nothing to others.
import { COPY } from "@/components/core/StartRaidButton/StartRaidButton.constants";
import { useStartRaidButton } from "@/components/core/StartRaidButton/StartRaidButton.hooks";
import type {
  IStartRaidButtonProps,
  IStartRaidButtonViewProps
} from "@/components/core/StartRaidButton/StartRaidButton.types";
import { StartRaidDialog } from "@/components/core/StartRaidDialog/index";
import { Button } from "@/components/ui/Button/index";
import { Icon } from "@/components/ui/Icon/index";

export function StartRaidButtonView({
  view,
  variant,
  size
}: IStartRaidButtonViewProps) {
  if (!view.isVisible) {
    return null;
  }

  return (
    <>
      <Button variant={variant} size={size} onClick={view.onOpen}>
        <Icon name='raid' size={15} />
        {COPY.newRaid}
      </Button>
      {view.isStarting && (
        <StartRaidDialog onClose={view.onClose} onStarted={view.onStarted} />
      )}
    </>
  );
}

export function StartRaidButton({
  variant = "primary",
  size = "small"
}: IStartRaidButtonProps) {
  const view = useStartRaidButton();

  return <StartRaidButtonView view={view} variant={variant} size={size} />;
}

export default StartRaidButton;
