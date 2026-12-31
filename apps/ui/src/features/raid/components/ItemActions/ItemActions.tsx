import { PlayerLink } from "@/components/core/PlayerLink/index";
import { Button } from "@/components/ui/Button/index";
import { Icon } from "@/components/ui/Icon/index";

import { HoldControls } from "@/features/raid/components/HoldControls/index";
import { COPY } from "@/features/raid/components/ItemActions/ItemActions.constants";
import { useItemActions } from "@/features/raid/components/ItemActions/ItemActions.hooks";
import type { IItemActionsProps } from "@/features/raid/components/ItemActions/ItemActions.types";
import { ReserveButton } from "@/features/raid/components/ReserveButton/index";

/** The item's actions: the reserve button, or "Held for …", and the leader's hold, release or sale proposal. */
export function ItemActions(props: IItemActionsProps) {
  const view = useItemActions(props);
  const { raidId, row, cls, reserves } = props;

  return (
    <>
      {view.hold !== undefined && (
        <span className='inline-flex items-center gap-1.5 text-[13px] font-bold text-brass'>
          <Icon name='lock' size={14} />
          {view.heldForYou && COPY.heldForYou}
          {!view.heldForYou && (
            <>
              {COPY.heldFor}{" "}
              <PlayerLink
                name={view.hold.heldFor}
                characterId={view.hold.playerId}
              />
            </>
          )}
        </span>
      )}
      {view.showReserve && (
        <ReserveButton
          raidId={raidId}
          itemId={row.item.id}
          itemName={row.item.name}
          reserves={reserves}
          canEquip={row.canEquip}
          cls={cls}
        />
      )}
      {view.ownedAction && (
        <Button
          variant='quiet'
          size='small'
          aria-label={view.ownedAction.description}
          onClick={view.ownedAction.onClick}
        >
          {view.ownedAction.label}
        </Button>
      )}
      {view.showHoldControls && (
        <HoldControls
          held={view.hold !== undefined}
          releasePending={view.releasePending}
          onRelease={view.onRelease}
          onHold={view.onHold}
          onSell={view.onSell}
        />
      )}
    </>
  );
}

export default ItemActions;
