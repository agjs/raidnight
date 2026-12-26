/*
 * What a part of a page shows before there is anything in it: what will be here, why it is not yet, and the one
 * thing to do about it.
 */
import {
  EMPTY_CLASS,
  EMPTY_TEXT_CLASS,
  EMPTY_TITLE_CLASS
} from "@/components/ui/Empty/Empty.constants";
import { useEmptyView } from "@/components/ui/Empty/Empty.hooks";
import type { IEmptyProps } from "@/components/ui/Empty/Empty.types";
import { Icon } from "@/components/ui/Icon/index";

export function Empty({ icon, title, children, actions }: IEmptyProps) {
  const view = useEmptyView(children, actions);

  return (
    <div className={EMPTY_CLASS.state}>
      <span className={EMPTY_CLASS.icon}>
        <Icon name={icon} />
      </span>
      <div>
        <b className={EMPTY_TITLE_CLASS}>{title}</b>
        {view.showText ? <p className={EMPTY_TEXT_CLASS}>{children}</p> : null}
        {view.showActions ? (
          <div className={EMPTY_CLASS.actions}>{actions}</div>
        ) : null}
      </div>
    </div>
  );
}

export default Empty;
