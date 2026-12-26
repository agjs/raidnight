/** The sentence that says who asks to play which boss, and in whose place. */
import { PlayerLink } from "@/components/core/PlayerLink/index";

import { COPY } from "@/features/raid/components/BossRequestLine/BossRequestLine.constants";
import { useBossRequestLine } from "@/features/raid/components/BossRequestLine/BossRequestLine.hooks";
import type { IBossRequestLineProps } from "@/features/raid/components/BossRequestLine/BossRequestLine.types";

export function BossRequestLine({ request, bossName }: IBossRequestLineProps) {
  const { whoNote, replacesName } = useBossRequestLine(request);

  return (
    <>
      <PlayerLink name={request.fromName} />
      {whoNote} {COPY.asksToPlay} <b>{bossName}</b>
      {replacesName !== null && (
        <>
          {" "}
          {COPY.replacingBefore} <PlayerLink name={replacesName} />
          {COPY.replacingAfter}
        </>
      )}
      .
    </>
  );
}

export default BossRequestLine;
