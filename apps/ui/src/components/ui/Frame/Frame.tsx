// A raid frame: one player as a bar in their class colour, as in game. Sitting out is a dashed outline.
import { cn } from "@/lib/classnames/cn";

import {
  FRAME_CLASS,
  FRAME_COPY,
  OPEN_FRAME_CLASS
} from "@/components/ui/Frame/Frame.constants";
import { useFrameView } from "@/components/ui/Frame/Frame.hooks";
import type {
  IFrameProps,
  IOpenFrameProps
} from "@/components/ui/Frame/Frame.types";
import { Icon, RoleIcon } from "@/components/ui/Icon/index";

export function Frame(props: IFrameProps) {
  const view = useFrameView(props);
  const body = (
    <>
      <span className={FRAME_CLASS.role} title={view.roleTitle}>
        <RoleIcon role={view.role} />
      </span>
      <span className={FRAME_CLASS.name}>{view.name}</span>
      {view.tentative ? (
        <span
          className={FRAME_CLASS.maybe}
          aria-label={FRAME_COPY.tentativeTitle}
        >
          {FRAME_COPY.tentative}
        </span>
      ) : null}
      {view.shown !== "" ? (
        <small className={FRAME_CLASS.small}>{view.shown}</small>
      ) : null}
      {view.pinned ? (
        <span
          className={FRAME_CLASS.pin}
          title={FRAME_COPY.pinned}
          aria-label={FRAME_COPY.pinned}
        />
      ) : null}
    </>
  );

  if (view.isPick) {
    return (
      <button
        type='button'
        className={view.rootClass}
        style={view.style}
        title={view.title}
        onClick={view.onPick}
        {...view.dnd}
      >
        {body}
      </button>
    );
  }

  return (
    <div className={view.rootClass} style={view.style} title={view.title}>
      {body}
    </div>
  );
}

/** A place nobody has yet, drawn as an empty frame. With `onPick` it is a button a leader fills. */
export function OpenFrame({ role, label, onPick, pickLabel }: IOpenFrameProps) {
  const body = (
    <>
      <span className={OPEN_FRAME_CLASS.mark}>
        {role === undefined ? (
          <Icon name='players' />
        ) : (
          <RoleIcon role={role} />
        )}
      </span>
      <span className={OPEN_FRAME_CLASS.label}>{label}</span>
    </>
  );

  if (onPick === undefined) {
    return <div className={OPEN_FRAME_CLASS.frame}>{body}</div>;
  }

  return (
    <button
      type='button'
      className={cn(OPEN_FRAME_CLASS.frame, OPEN_FRAME_CLASS.pick)}
      aria-label={pickLabel}
      onClick={onPick}
    >
      {body}
    </button>
  );
}

export default Frame;
