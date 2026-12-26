// The game-style item tooltip. Used as the card body and as the hover/tap popup in list view.
import { ITEM_TOOLTIP_CLASS } from "@/components/core/ItemTooltip/ItemTooltip.constants";
import { useItemTooltip } from "@/components/core/ItemTooltip/ItemTooltip.hooks";
import type {
  IItemTooltipProps,
  TooltipRow
} from "@/components/core/ItemTooltip/ItemTooltip.types";

export { QUALITY_COLOUR } from "@/components/core/ItemTooltip/ItemTooltip.constants";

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

export function ItemTooltip(props: IItemTooltipProps) {
  const view = useItemTooltip(props);

  return (
    <div className={ITEM_TOOLTIP_CLASS.body}>
      <div className={ITEM_TOOLTIP_CLASS.name} style={view.nameStyle}>
        {view.name}
      </div>
      {renderTooltipRows(view.rows)}
    </div>
  );
}

export default ItemTooltip;
