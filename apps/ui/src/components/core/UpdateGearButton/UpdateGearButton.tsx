// Reads the viewer's own gear from the game now. It is read every day anyway; this is for right after a new item.
import { COPY } from "@/components/core/UpdateGearButton/UpdateGearButton.constants";
import { useUpdateGearButton } from "@/components/core/UpdateGearButton/UpdateGearButton.hooks";
import type { IUpdateGearButtonProps } from "@/components/core/UpdateGearButton/UpdateGearButton.types";
import { Button } from "@/components/ui/Button/index";
import { Icon } from "@/components/ui/Icon/index";

export function UpdateGearButton(props: IUpdateGearButtonProps) {
  const view = useUpdateGearButton(props);

  return (
    <Button
      variant='steel'
      size='small'
      title={view.hint}
      onClick={view.onUpdate}
    >
      <Icon name='refresh' />
      {COPY.updateGear}
    </Button>
  );
}

export default UpdateGearButton;
