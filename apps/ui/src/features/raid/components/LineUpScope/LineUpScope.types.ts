/** Which bosses a move is applied to: this one, or this one and every later boss. */
export interface ILineUpScopeProps {
  later: boolean;
  onThisBoss: () => void;
  onLaterBosses: () => void;
}

export interface ILineUpScopeView {
  thisOn: boolean;
  laterOn: boolean;
}
