/*
 * The name of something a player can craft or bring. Hover or focus shows a game-style tooltip with what it does,
 * the profession behind it and everyone here who makes it; a click pins the tooltip until the next click.
 */
import { createPortal } from "react-dom";

import {
  CRAFT_CLASS,
  CRAFT_COPY
} from "@/components/core/CraftName/CraftName.constants";
import {
  type ICraftLineView,
  type ICraftMakerView,
  type ICraftNameView,
  useCraftName
} from "@/components/core/CraftName/CraftName.hooks";
import type { ICraftNameProps } from "@/components/core/CraftName/CraftName.types";
import { GameIcon } from "@/components/core/GameIcon/index";
import { Button } from "@/components/ui/Button/index";

export type { CraftTip } from "@/components/core/CraftName/CraftName.types";

export function CraftName(props: ICraftNameProps) {
  const view = useCraftName(props);

  return (
    <>
      <span className={CRAFT_CLASS.name}>
        <Button
          variant='tip'
          ref={view.ref}
          colour={view.nameColour}
          aria-expanded={view.open}
          onMouseEnter={view.hoverOn}
          onMouseLeave={view.hoverOff}
          onFocus={view.hoverOn}
          onBlur={view.hoverOff}
          onClick={view.toggle}
        >
          {props.item.name}
        </Button>
      </span>
      {view.open
        ? createPortal(
            <div
              ref={view.tipRef}
              className={CRAFT_CLASS.tip}
              style={view.tipStyle}
              role='tooltip'
            >
              <CraftTooltipBody
                view={view}
                name={props.item.name}
                icon={view.icon}
                type={view.typeLine}
              />
            </div>,
            document.body
          )
        : null}
    </>
  );
}

function renderLines(lines: ICraftLineView[]) {
  return lines.map((line) => (
    <div key={line.key} className={line.className}>
      {line.text}
    </div>
  ));
}

function renderMakers(makers: ICraftMakerView[]) {
  return makers.map((maker) => (
    <b key={maker.key} style={maker.style}>
      {maker.name}
    </b>
  ));
}

interface ICraftTooltipBodyProps {
  view: ICraftNameView;
  name: string;
  icon: string | null | undefined;
  type: string | null;
}

function CraftTooltipBody({ view, name, icon, type }: ICraftTooltipBodyProps) {
  return (
    <div className={CRAFT_CLASS.body}>
      <div className={CRAFT_CLASS.head}>
        <GameIcon icon={icon} size={36} kind='recipe' />
        <div>
          <div className={CRAFT_CLASS.title} style={view.nameStyle}>
            {name}
          </div>
          {type !== null ? (
            <div className={CRAFT_CLASS.type}>{type}</div>
          ) : null}
        </div>
      </div>
      {renderLines(view.lines)}
      {view.materials !== null ? (
        <div className={CRAFT_CLASS.needs}>
          <span className={CRAFT_CLASS.needsType}>{view.madeFrom}</span>
          {view.materials}
        </div>
      ) : null}
      <div className={CRAFT_CLASS.source}>{view.source}</div>
      {view.makers.length > 0 ? (
        <div className={CRAFT_CLASS.makers}>
          <span className={CRAFT_CLASS.makersType}>{CRAFT_COPY.madeHere}</span>
          {renderMakers(view.makers)}
        </div>
      ) : null}
      {view.showNobody ? (
        <div className={CRAFT_CLASS.nobody}>{CRAFT_COPY.nobodyMakes}</div>
      ) : null}
    </div>
  );
}

export default CraftName;
