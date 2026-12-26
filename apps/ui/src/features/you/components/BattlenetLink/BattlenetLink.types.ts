export interface IBattlenetLinkProps {
  /** Every character on the account is verified. */
  allVerified: boolean;
  /** At least one character is verified. */
  any: boolean;
}

export interface IBattlenetLinkView {
  label: string;
  title: string;
  onStart: () => void;
}
