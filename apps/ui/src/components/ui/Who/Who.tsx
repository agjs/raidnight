/**
 * A person (or a community) in a row: `picture`, then the children, a `WhoName` and a `WhoLine` under it.
 * Their look is closed: no `className`, no `style`.
 */
import {
  whoLineVariants,
  whoNameVariants,
  whoTextVariants,
  whoVariants
} from "./Who.constants";
import type { IWhoProps, IWhoTextProps } from "./Who.types";

export function Who({ picture, inTable, grow, children, ...rest }: IWhoProps) {
  return (
    <span className={whoVariants({ inTable, grow })} {...rest}>
      {picture}
      <span className={whoTextVariants()}>{children}</span>
    </span>
  );
}

export function WhoName(props: IWhoTextProps) {
  return <span className={whoNameVariants()} {...props} />;
}

export function WhoLine(props: IWhoTextProps) {
  return <small className={whoLineVariants()} {...props} />;
}

export default Who;
