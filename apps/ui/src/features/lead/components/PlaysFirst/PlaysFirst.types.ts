export interface IPlaysFirstProps {
  raidId: string;
  onClose: () => void;
}

export interface IPresetRow {
  id: string;
  name: string;
  about: string;
  isChosen: boolean;
  handlePick: () => void;
}

export interface IPlaysFirstView {
  rows: IPresetRow[];
  isSaving: boolean;
}
