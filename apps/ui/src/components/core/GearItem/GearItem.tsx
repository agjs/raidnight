/*
 * One worn item: icon, name in its quality colour, slot and enchant. Hover or focus anywhere on the row shows the
 * item's tooltip in the game's own words; a click or tap pins it until the next click.
 */
import { createPortal } from "react-dom";

import { GEAR_CLASS } from "@/components/core/GearItem/GearItem.constants";
import { useGearItem } from "@/components/core/GearItem/GearItem.hooks";
import type {
  GearTipRow,
  IGearItemProps
} from "@/components/core/GearItem/GearItem.types";
import { Row } from "@/components/ui/Row/index";

function renderTipRows(rows: GearTipRow[]) {
  return rows.map((row) =>
    row.kind === "split" ? (
      <div key={row.key} className={GEAR_CLASS.split}>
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

export function GearItem({ item }: IGearItemProps) {
  const view = useGearItem(item);

  return (
    <>
      <Row
        variant='gear'
        ref={view.ref}
        aria-expanded={view.open}
        onMouseEnter={view.hoverOn}
        onMouseLeave={view.hoverOff}
        onMouseMove={view.trackPointer}
        onFocus={view.hoverOn}
        onBlur={view.hoverOff}
        onClick={view.toggle}
      >
        {view.hasIcon ? (
          <img
            className={GEAR_CLASS.picture}
            src={view.icon ?? undefined}
            alt=''
            width={GEAR_CLASS.icon}
            height={GEAR_CLASS.icon}
            loading='lazy'
          />
        ) : (
          <span className={GEAR_CLASS.none} />
        )}
        <span className={GEAR_CLASS.text}>
          <b className={view.quality}>{item.name}</b>
          <small className={GEAR_CLASS.slot}>
            {view.slot}
            {view.enchant !== null ? (
              <em className={GEAR_CLASS.enchant}> · {view.enchant}</em>
            ) : null}
          </small>
        </span>
      </Row>
      {view.open
        ? createPortal(
            <div
              ref={view.tipRef}
              className={GEAR_CLASS.tip}
              role='tooltip'
              style={view.tipStyle}
            >
              <div className={GEAR_CLASS.body}>
                <div className={view.tipTitleClass}>{item.name}</div>
                {renderTipRows(view.tipRows)}
              </div>
            </div>,
            document.body
          )
        : null}
    </>
  );
}

export default GearItem;
