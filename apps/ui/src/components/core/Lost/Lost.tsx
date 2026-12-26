// A dead end: the address leads nowhere, or to something that is gone. One painting, a few words, a way back.
import {
  LOST_ART_SRC,
  LOST_CLASS
} from "@/components/core/Lost/Lost.constants";
import { useLostView } from "@/components/core/Lost/Lost.hooks";
import type { ILostProps } from "@/components/core/Lost/Lost.types";

export function Lost({ title, line, children }: ILostProps) {
  const view = useLostView(children);

  return (
    <div className={LOST_CLASS.page}>
      <img className={LOST_CLASS.art} src={LOST_ART_SRC} alt='' />
      <h1 className={LOST_CLASS.title}>{title}</h1>
      <p className={LOST_CLASS.line}>{line}</p>
      {view.showActions ? (
        <div className={LOST_CLASS.actions}>{children}</div>
      ) : null}
    </div>
  );
}

export default Lost;
