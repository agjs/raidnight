/**
 * A row of text tabs. `Tab` is a tab that is a button, `TabLink` one that is a page of the app, `TabCount` the
 * number beside a tab's name. Their look is closed: no `className`, no `style`.
 */
import { Link } from "react-router-dom";

import { tabCountVariants, tabVariants, tabsVariants } from "./Tabs.constants";
import type {
  ITabCountProps,
  ITabLinkProps,
  ITabProps,
  ITabsProps
} from "./Tabs.types";

export function Tabs({ as: Tag = "nav", bar, ...rest }: ITabsProps) {
  return <Tag className={tabsVariants({ bar })} {...rest} />;
}

export function Tab({ on, type = "button", ...rest }: ITabProps) {
  return <button type={type} className={tabVariants({ on })} {...rest} />;
}

export function TabLink({ on = false, to, ...rest }: ITabLinkProps) {
  return (
    <Link
      to={to}
      className={tabVariants({ on })}
      aria-current={on ? "page" : undefined}
      {...rest}
    />
  );
}

export function TabCount(props: ITabCountProps) {
  return <span className={tabCountVariants()} {...props} />;
}

export default Tabs;
