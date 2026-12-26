/** One raid size: its name and how many tanks, healers and damage players it takes. */
export interface ISettingsLineUpView {
  label: string;
  tanks: number;
  healers: number;
  damage: number;
  onTanks: (value: number) => void;
  onHealers: (value: number) => void;
  onDamage: (value: number) => void;
}

/** The line-up card, already worked out by its hook. */
export interface ISettingsLineUpsView {
  rows: ISettingsLineUpView[];
}

export interface ISettingsLineUpsProps {
  rows: ISettingsLineUpView[];
}

export interface ISettingsLineUpsViewProps {
  view: ISettingsLineUpsView;
}

export interface ISettingsLineUpRowProps {
  row: ISettingsLineUpView;
}

export interface ISettingsLineUpRowsProps {
  rows: ISettingsLineUpView[];
}
