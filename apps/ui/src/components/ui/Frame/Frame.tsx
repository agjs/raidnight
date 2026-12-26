// A raid frame: one player as a bar in their class colour, as in game. Sitting out is a dashed outline.
import { FRAME_CLASS, FRAME_COPY } from "@/components/ui/Frame/Frame.constants";
import { useFrameView } from "@/components/ui/Frame/Frame.hooks";
import type { IFrameProps } from "@/components/ui/Frame/Frame.types";
import { RoleIcon } from "@/components/ui/Icon/index";

export function Frame(props: IFrameProps) {
  const view = useFrameView(props);
  const body = (
    <>
      <span className={FRAME_CLASS.role} title={view.roleTitle}>
        <RoleIcon role={view.role} />
      </span>
      <span className={FRAME_CLASS.name}>{view.name}</span>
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
        onClick={view.onPick}
        {...view.dnd}
      >
        {body}
      </button>
    );
  }

  return (
    <div className={view.rootClass} style={view.style}>
      {body}
    </div>
  );
}

export default Frame;
