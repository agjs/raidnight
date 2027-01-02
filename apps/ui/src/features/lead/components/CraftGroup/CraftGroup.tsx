/**
 * One group of the crafting guide: a header with its profession's icon, then each item with its stand-ins.
 */
import { CraftName } from "@/components/core/CraftName/index";
import { ProfessionIcon } from "@/components/core/ProfessionIcon/index";

import { AddToCart } from "@/features/lead/components/CraftCart/index";
import {
  COPY,
  GROUP_ICON_SIZE
} from "@/features/lead/components/CraftGroup/CraftGroup.constants";
import { useCraftGroup } from "@/features/lead/components/CraftGroup/CraftGroup.hooks";
import type {
  ICraftAltListProps,
  ICraftGroupProps,
  ICraftGroupViewProps,
  ICraftOptionView,
  ICraftRowEndProps,
  ICraftRowItemProps,
  ICraftRowListProps
} from "@/features/lead/components/CraftGroup/CraftGroup.types";
import { CraftItemIcon } from "@/features/lead/components/CraftItemIcon/index";
import { CraftMakers } from "@/features/lead/components/CraftMakers/index";

// .cg-group .. .cg-note: one group of the crafting guide
const GROUP = "mb-[30px]";
const GROUP_HEAD = "flex items-center gap-3 pb-2.5 border-b border-rule";
const GROUP_COUNT = "ml-auto text-[13px] text-muted";
const ITEM_ROW =
  "flex gap-3.5 py-[13px] border-b border-hairline last:border-b-0";
const LINE =
  "flex min-w-0 flex-1 items-baseline justify-between gap-3.5 max-[640px]:flex-col max-[640px]:gap-0.5 [&_b]:text-[15.5px] [&_b]:text-fg [&>span:last-child:has(a)]:flex-none [&>span:last-child:has(a)]:max-w-[60%] [&>span:last-child:has(a)]:text-[13.5px] max-[640px]:[&>span:last-child:has(a)]:max-w-none max-[640px]:[&>span:last-child:has(a)]:justify-start";
const BODY = "flex-1 min-w-0";
const ALTS =
  "grid gap-1.5 mt-[9px] mb-0 p-0 list-none [&>li]:flex [&>li]:items-center [&>li]:gap-[9px] [&>li]:text-[14px] [&>li]:text-fg-soft [&>li>:first-child]:rounded-[5px] [&>li>:first-child]:opacity-90 [&>li]:before:content-['or'] [&>li]:before:order-[-1] [&>li]:before:w-4 [&>li]:before:text-[12px] [&>li]:before:text-dim [&>li_.craftname]:text-[14px] [&>li_.craftname]:font-medium [&>li_.craftname]:text-fg-soft";
const TAG =
  "flex-none px-[9px] py-0.5 border border-rule rounded-full text-[12px] font-semibold text-muted";
const NOBODY = "flex-none text-[13.5px] text-dim";

function CraftRowEnd({ end }: ICraftRowEndProps) {
  if (end.kind === "makers") {
    return <CraftMakers makers={end.makers} />;
  }

  if (end.kind === "tag") {
    return (
      <span className={TAG} title={end.title}>
        {end.label}
      </span>
    );
  }

  if (end.kind === "nobody") {
    return <span className={NOBODY}>{end.label}</span>;
  }

  return null;
}

function CraftOptionLine({ option }: { option: ICraftOptionView }) {
  return (
    <div className='flex min-w-0 flex-1 items-center gap-2'>
      <div className={LINE}>
        <CraftName item={option.tip} />
        <CraftRowEnd end={option.end} />
      </div>
      {option.end.kind === "makers" && (
        <AddToCart name={option.tip.name} craft={option.craft} />
      )}
    </div>
  );
}

function CraftAltOption({ alt }: { alt: ICraftOptionView }) {
  return (
    <li>
      <CraftItemIcon icon={alt.icon} craft={alt.craft} size={alt.iconSize} />
      <CraftOptionLine option={alt} />
    </li>
  );
}

function CraftAltList({ alts }: ICraftAltListProps) {
  return alts.map((alt) => <CraftAltOption key={alt.key} alt={alt} />);
}

function CraftRowItem({ row }: ICraftRowItemProps) {
  return (
    <div className={ITEM_ROW}>
      <CraftItemIcon
        icon={row.main.icon}
        craft={row.main.craft}
        size={row.main.iconSize}
        stand={row.main.stand}
      />
      <div className={BODY}>
        <CraftOptionLine option={row.main} />
        {row.briefText !== "" && (
          <small className='mt-px block text-[13.5px] text-muted'>
            {row.briefText}
          </small>
        )}
        {row.alts.length > 0 && (
          <ul className={ALTS} aria-label={COPY.standIns}>
            <CraftAltList alts={row.alts} />
          </ul>
        )}
        {row.noteText !== null && (
          <p className='mt-[9px] mb-0 text-[13px] text-dim'>{row.noteText}</p>
        )}
      </div>
    </div>
  );
}

function CraftRowList({ rows }: ICraftRowListProps) {
  return rows.map((row) => <CraftRowItem key={row.key} row={row} />);
}

export function CraftGroupView({ view }: ICraftGroupViewProps) {
  return (
    <section className={GROUP}>
      <header className={GROUP_HEAD}>
        <ProfessionIcon name={view.iconName} size={GROUP_ICON_SIZE} />
        <h3 className='m-0 text-[17px] font-bold text-fg'>{view.label}</h3>
        {view.countText !== null && (
          <span className={GROUP_COUNT}>{view.countText}</span>
        )}
      </header>
      <CraftRowList rows={view.rows} />
    </section>
  );
}

export function CraftGroup(props: ICraftGroupProps) {
  const view = useCraftGroup(props);

  return <CraftGroupView view={view} />;
}

export default CraftGroup;
