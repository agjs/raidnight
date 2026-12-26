// The line-up card: for each raid size, how many tanks, healers and damage players it takes.
import { Fragment } from "react";

import { Cap } from "@/components/ui/Cap/index";
import { Card } from "@/components/ui/Card/index";
import { Icon } from "@/components/ui/Icon/index";

import {
  COLUMN_ICONS,
  COPY
} from "@/features/lead/components/SettingsLineUps/SettingsLineUps.constants";
import { useSettingsLineUps } from "@/features/lead/components/SettingsLineUps/SettingsLineUps.hooks";
import type {
  ISettingsLineUpRowProps,
  ISettingsLineUpRowsProps,
  ISettingsLineUpsProps,
  ISettingsLineUpsViewProps
} from "@/features/lead/components/SettingsLineUps/SettingsLineUps.types";
import { SettingsNumberInput } from "@/features/lead/components/SettingsNumberInput/index";

function SettingsLineUpRow({ row }: ISettingsLineUpRowProps) {
  const tanksLabel = `${row.label}: ${COPY.tanksAria}`;
  const healersLabel = `${row.label}: ${COPY.healersAria}`;
  const damageLabel = `${row.label}: ${COPY.damageAria}`;

  return (
    <Fragment>
      <b className='text-[14.5px]'>{row.label}</b>
      <SettingsNumberInput
        label={tanksLabel}
        value={row.tanks}
        onChange={row.onTanks}
      />
      <SettingsNumberInput
        label={healersLabel}
        value={row.healers}
        onChange={row.onHealers}
      />
      <SettingsNumberInput
        label={damageLabel}
        value={row.damage}
        onChange={row.onDamage}
      />
    </Fragment>
  );
}

function SettingsLineUpRows({ rows }: ISettingsLineUpRowsProps) {
  return rows.map((row) => <SettingsLineUpRow key={row.label} row={row} />);
}

// .set-sizes: the grid of counts per raid size; .set-col: a column heading with its icon
const SET_SIZES =
  "grid grid-cols-[1fr_repeat(3,84px)] gap-x-3 gap-y-2 items-center max-[520px]:grid-cols-[1fr_repeat(3,60px)] max-[520px]:gap-2";
const SET_COL =
  "flex items-center gap-1.5 text-[12.5px] text-muted [&_.ico]:size-3.5 [&_.ico]:text-brass max-[640px]:[&_.ico]:hidden";

export function SettingsLineUpsView({ view }: ISettingsLineUpsViewProps) {
  return (
    <Card gap='md'>
      <Cap as='h3' gap='md'>
        {COPY.title}
      </Cap>
      <div className={SET_SIZES}>
        <span />
        <span className={SET_COL}>
          <Icon name={COLUMN_ICONS.tanks} />
          {COPY.tanks}
        </span>
        <span className={SET_COL}>
          <Icon name={COLUMN_ICONS.healers} />
          {COPY.healers}
        </span>
        <span className={SET_COL}>
          <Icon name={COLUMN_ICONS.damage} />
          {COPY.damage}
        </span>
        <SettingsLineUpRows rows={view.rows} />
      </div>
    </Card>
  );
}

export function SettingsLineUps(props: ISettingsLineUpsProps) {
  const view = useSettingsLineUps(props);

  return <SettingsLineUpsView view={view} />;
}

export default SettingsLineUps;
