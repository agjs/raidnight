/*
 * The game-style item tooltip: the popup of an item's name. Pinned open (a click or a tap on the name) it ends
 * with one quiet link to the item's page in the item database, when the loot data has one.
 */
import { ItemLink } from "@/components/core/ItemLink/index";
import { ITEM_TOOLTIP_CLASS } from "@/components/core/ItemTooltip/ItemTooltip.constants";
import { useItemTooltip } from "@/components/core/ItemTooltip/ItemTooltip.hooks";
import type {
  IItemTooltipProps,
  TooltipRow
} from "@/components/core/ItemTooltip/ItemTooltip.types";

function renderTooltipRows(rows: TooltipRow[]) {
  return rows.map((row) =>
    row.kind === "split" ? (
      <div key={row.key} className={ITEM_TOOLTIP_CLASS.split}>
        <span>{row.left}</span>
        <span>{row.right}</span>
      </div>
    ) : (
      <div key={row.key} className={row.className}>
        {row.text}
      </div>
    )
  );
}

export { QUALITY_COLOUR } from "@/components/core/ItemTooltip/ItemTooltip.constants";

export function ItemTooltip(props: IItemTooltipProps) {
  const view = useItemTooltip(props);

  return (
    <div className={ITEM_TOOLTIP_CLASS.body}>
      {view.named && (
        <div className={ITEM_TOOLTIP_CLASS.name} style={view.nameStyle}>
          {view.name}
        </div>
      )}
      {renderTooltipRows(view.rows)}
      {view.pinned && <ItemLink item={view.item} look='line' />}
    </div>
  );
}

export default ItemTooltip;
