export interface IVerifyStart {
  /** The browser is on its way to Battle.net. */
  isOpening: boolean;
  label: string;
  start: () => void;
}
