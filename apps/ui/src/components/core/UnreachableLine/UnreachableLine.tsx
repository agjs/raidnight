/*
 * For leaders: the players the bot cannot message, on one line. Three or fewer are named; more are a count out of
 * everyone, and the names open on a tap. Nothing is drawn when the bot reaches everyone.
 */
import { useUnreachableLine } from "@/components/core/UnreachableLine/UnreachableLine.hooks";
import type { IUnreachableLineProps } from "@/components/core/UnreachableLine/UnreachableLine.types";
import { Hint } from "@/components/ui/Hint/index";
import { Icon } from "@/components/ui/Icon/index";

export function UnreachableLine(props: IUnreachableLineProps) {
  const line = useUnreachableLine(props);

  if (line === null) {
    return null;
  }

  return (
    <p className='relative m-0 flex items-center gap-2 text-[14px] text-fg'>
      <Icon name='bell' size={15} tone='brass' />
      <span>
        {line.before}{" "}
        {line.names === null ? (
          <b>{line.who}</b>
        ) : (
          <Hint label={line.who}>{line.names}</Hint>
        )}
        .
      </span>
    </p>
  );
}

export default UnreachableLine;
