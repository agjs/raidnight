/**
 * A filled panel of actions. Its rows are `Row variant='menu'` (or `RowLink`). Its look is closed: the parent
 * places it, and a menu that opens over the page is `floating`.
 */
import { menuVariants } from "./Menu.constants";
import type { IMenuProps } from "./Menu.types";

export function Menu({ as: Tag = "div", floating, ...rest }: IMenuProps) {
  return <Tag className={menuVariants({ floating })} {...rest} />;
}

export default Menu;
